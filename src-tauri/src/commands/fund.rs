use serde::{Deserialize, Serialize};
use tauri_plugin_http::reqwest;

#[derive(Debug, Serialize, Deserialize)]
pub struct FundInfo {
    pub fund_code: String,
    pub fund_name: String,
    pub fund_type: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct FundEstimation {
    pub fund_code: String,
    pub fund_name: String,
    pub gsz: f64,
    pub gszzl: f64,
    pub gztime: String,
    pub dwjz: f64,
    pub jzrq: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MarketIndex {
    pub sh: f64,
    pub sz: f64,
    pub cy: f64,
}

const FUND_LIST_URL: &str = "http://fund.eastmoney.com/js/fundcode_search.js";
const FUND_ESTIMATION_URL: &str = "http://fundgz.1234567.com.cn/js/";

fn parse_jsonp<'a>(jsonp: &'a str, prefix: &str) -> Option<&'a str> {
    let start = jsonp.find(prefix)?;
    let json_start = jsonp[start + prefix.len()..].find('(')? + start + prefix.len() + 1;
    let json_end = jsonp.rfind(')')?;
    Some(&jsonp[json_start..json_end])
}

#[tauri::command]
pub async fn get_fund_list() -> Result<Vec<FundInfo>, String> {
    let client = reqwest::Client::new();

    let response = client
        .get(FUND_LIST_URL)
        .header("Referer", "http://fund.eastmoney.com/")
        .header("User-Agent", "Mozilla/5.0")
        .timeout(std::time::Duration::from_secs(8))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let body = response.text().await.map_err(|e| e.to_string())?;

    let mut funds: Vec<FundInfo> = Vec::new();

    for line in body.lines() {
        if line.contains('=') && line.contains(',') {
            let parts: Vec<&str> = line.split('=').collect();
            if parts.len() >= 2 {
                let data = parts[1].trim();
                let fields: Vec<&str> = data.split(',').collect();
                if fields.len() >= 4 {
                    let fund_code = fields[0].trim().to_string();
                    let fund_type = fields[1].trim().to_string();
                    let _pinyin = fields[2].trim().to_string();
                    let fund_name = fields[3].trim().to_string();

                    funds.push(FundInfo {
                        fund_code,
                        fund_name,
                        fund_type: Some(fund_type),
                    });
                }
            }
        }
    }

    Ok(funds)
}

#[tauri::command]
pub async fn get_fund_estimation(codes: Vec<String>) -> Result<Vec<FundEstimation>, String> {
    let client = reqwest::Client::new();
    let mut results: Vec<FundEstimation> = Vec::new();

    for code in codes {
        let url = format!("{}{}.js", FUND_ESTIMATION_URL, code);

        let response = client
            .get(&url)
            .header("Referer", "http://fund.eastmoney.com/")
            .header("User-Agent", "Mozilla/5.0")
            .timeout(std::time::Duration::from_secs(8))
            .send()
            .await;

        if let Ok(res) = response {
            if let Ok(body) = res.text().await {
                if let Some(json_str) = parse_jsonp(&body, &format!("json_{}", code)) {
                    if let Ok(data) = serde_json::from_str::<serde_json::Value>(json_str) {
                        let estimation = FundEstimation {
                            fund_code: data["fundcode"].as_str().unwrap_or(&code).to_string(),
                            fund_name: data["name"].as_str().unwrap_or("").to_string(),
                            gsz: data["gsz"].as_str().and_then(|s| s.parse().ok()).unwrap_or(0.0),
                            gszzl: data["gszzl"].as_str().and_then(|s| s.parse().ok()).unwrap_or(0.0),
                            gztime: data["gztime"].as_str().unwrap_or("").to_string(),
                            dwjz: data["dwjz"].as_str().and_then(|s| s.parse().ok()).unwrap_or(0.0),
                            jzrq: data["jzrq"].as_str().unwrap_or("").to_string(),
                        };
                        results.push(estimation);
                    }
                }
            }
        }
    }

    Ok(results)
}

#[tauri::command]
pub async fn get_market_index() -> Result<MarketIndex, String> {
    let client = reqwest::Client::new();

    let url = "http://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&invt=2&fields=f2,f12&secids=1.000001,0.399001,0.399006";

    let response = client
        .get(url)
        .header("Referer", "http://quote.eastmoney.com/")
        .header("User-Agent", "Mozilla/5.0")
        .timeout(std::time::Duration::from_secs(8))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let body = response.text().await.map_err(|e| e.to_string())?;
    let data: serde_json::Value = serde_json::from_str(&body).map_err(|e| e.to_string())?;

    let diff = data["data"]["diff"].as_array().ok_or("No diff data")?;

    let mut sh = 0.0;
    let mut sz = 0.0;
    let mut cy = 0.0;

    for item in diff {
        let code = item["f12"].as_str().unwrap_or("");
        let price = item["f2"].as_f64().unwrap_or(0.0);

        if code == "000001" {
            sh = price;
        } else if code == "399001" {
            sz = price;
        } else if code == "399006" {
            cy = price;
        }
    }

    Ok(MarketIndex { sh, sz, cy })
}
