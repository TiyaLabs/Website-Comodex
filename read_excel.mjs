import * as XLSX from 'xlsx';

try {
  const wb = XLSX.readFile('data/Database Coal & Mineral Price.xlsx');
  console.log("Sheet names:", wb.SheetNames);
  
  for (const sheetName of wb.SheetNames) {
    console.log(`\n--- Sheet: ${sheetName} ---`);
    const ws = wb.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
    console.log("Rows 1-5:");
    for (let i = 0; i < Math.min(5, data.length); i++) {
      console.log(`Row ${i + 1}:`, data[i]);
    }
  }
} catch (e) {
  console.error("Error reading excel:", e);
}
