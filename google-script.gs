
/**
 * GOOGLE APPS SCRIPT FOR VEHICLE LOG SYSTEM
 * Paste this into 'Extensions > Apps Script' in your Google Sheet.
 */

function initialSetup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  const sheets = {
    "employees": ["id", "emp_code", "fullname", "department", "position"],
    "vehicles": ["id", "vehicle_type", "brand", "model", "license_plate", "province", "color", "owner_id"],
    "driving_logs": ["id", "employee_id", "vehicle_id", "drive_date", "period_start", "period_end", "rate_per_day", "total_cost", "note", "created_at"],
    "settings": ["key", "value", "description"]
  };
  
  for (let name in sheets) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    sheet.clear();
    sheet.getRange(1, 1, 1, sheets[name].length).setValues([sheets[name]]).setFontWeight("bold").setBackground("#f3f3f3");
    sheet.setFrozenRows(1);
  }

  const settingsSheet = ss.getSheetByName("settings");
  settingsSheet.appendRow(["rate_car", "90", "อัตราต่อวันสำหรับรถยนต์"]);
  settingsSheet.appendRow(["rate_others", "70", "อัตราต่อวันสำหรับรถประเภทอื่นๆ"]);
  
  return "Setup completed!";
}

function doGet(e) {
  const action = e.parameter.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  let data = [];
  try {
    if (action === "getEmployees") data = getSheetData(ss, "employees");
    else if (action === "getVehicles") data = getSheetData(ss, "vehicles");
    else if (action === "getLogs") data = getSheetData(ss, "driving_logs");
    else if (action === "getSettings") data = getSheetData(ss, "settings");
    return createJsonResponse(data);
  } catch (err) {
    return createJsonResponse({ error: err.toString() });
  }
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let params;
  
  try {
    // พยายามแกะข้อมูล JSON จาก body
    params = JSON.parse(e.postData.contents);
  } catch (err) {
    return createJsonResponse({ success: false, message: "Invalid JSON in request body" });
  }
  
  const action = params.action;
  
  try {
    if (action === "saveLog") {
      const sheet = ss.getSheetByName("driving_logs");
      const log = params.data;
      
      // ตรวจสอบการซ้ำซ้อน
      const existingData = sheet.getDataRange().getValues();
      const isDuplicate = existingData.some(row => 
        row[1].toString() === log.employee_id.toString() && 
        row[3].toString().includes(log.drive_date)
      );
      
      if (isDuplicate) return createJsonResponse({ success: false, message: "พนักงานท่านนี้ลงทะเบียนใช้วันนี้ไปแล้ว" });
      
      const newId = Utilities.getUuid();
      sheet.appendRow([
        newId, 
        log.employee_id, 
        log.vehicle_id, 
        log.drive_date, 
        log.period_start, 
        log.period_end, 
        log.rate_per_day, 
        log.total_cost, 
        log.note, 
        new Date().toISOString()
      ]);
      return createJsonResponse({ success: true, id: newId });
    }
    
    if (action === "saveEmployee") {
      return saveRecord(ss, "employees", params.data);
    }
    
    if (action === "deleteEmployee") {
      return deleteRecord(ss, "employees", params.id);
    }

    if (action === "saveVehicle") {
      return saveRecord(ss, "vehicles", params.data);
    }
    
    if (action === "deleteVehicle") {
      return deleteRecord(ss, "vehicles", params.id);
    }

    if (action === "updateSettings") {
      const sheet = ss.getSheetByName("settings");
      const data = sheet.getDataRange().getValues();
      const newSettings = params.data;
      for (let key in newSettings) {
        for (let i = 1; i < data.length; i++) {
          if (data[i][0] === key) sheet.getRange(i + 1, 2).setValue(newSettings[key]);
        }
      }
      return createJsonResponse({ success: true });
    }

    if (action === "deleteLog") {
      return deleteRecord(ss, "driving_logs", params.id);
    }

    return createJsonResponse({ success: false, message: "Unknown action: " + action });
  } catch (err) {
    return createJsonResponse({ success: false, message: err.toString() });
  }
}

function saveRecord(ss, sheetName, record) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error("Sheet not found: " + sheetName);
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  let rowIndex = -1;
  let finalId = record.id;

  if (finalId) {
    for (let i = 1; i < data.length; i++) {
      if (data[i][0].toString() === finalId.toString()) {
        rowIndex = i + 1;
        break;
      }
    }
  }

  if (!finalId) {
    finalId = Utilities.getUuid();
    record.id = finalId;
  }

  const rowData = headers.map(h => record[h] !== undefined ? record[h] : "");
  
  if (rowIndex > -1) {
    sheet.getRange(rowIndex, 1, 1, headers.length).setValues([rowData]);
  } else {
    sheet.appendRow(rowData);
  }
  return createJsonResponse({ success: true, id: finalId });
}

function deleteRecord(ss, sheetName, id) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return createJsonResponse({ success: false, message: "Sheet not found" });
  
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0].toString() === id.toString()) {
      sheet.deleteRow(i + 1);
      return createJsonResponse({ success: true });
    }
  }
  return createJsonResponse({ success: false, message: "Record not found with ID: " + id });
}

function getSheetData(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  const rows = data.slice(1);
  return rows.map(row => {
    let obj = {};
    headers.forEach((header, i) => { obj[header] = row[i]; });
    return obj;
  });
}

function createJsonResponse(data) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  return output.setMimeType(ContentService.MimeType.JSON);
}
