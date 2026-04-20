// Holdings commands are handled by frontend using @tauri-apps/plugin-sql
// This file is kept for potential future backend-specific operations

use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Holding {
    pub id: i64,
    pub fund_code: String,
    pub fund_name: Option<String>,
    pub shares: f64,
    pub cost_price: f64,
    pub total_cost: Option<f64>,
    pub buy_date: Option<String>,
    pub created_at: i64,
    pub updated_at: i64,
}
