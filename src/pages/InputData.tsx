import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import type { DailyData } from '../types';
import * as XLSX from 'xlsx';
import { Upload } from 'lucide-react';

const InputData: React.FC = () => {
  const { data, addData, importBulkData } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const existing = data.find(d => d.date === date);
  const latest = data.length > 0 ? data[0] : null;

  const [formData, setFormData] = useState<Omit<DailyData, 'id' | 'date'>>({
    batubara: existing?.batubara || latest?.batubara || { hba: 0, ici: 0, ici1: 0 },
    emas: existing?.emas || latest?.emas || { hma: 0, lbma: 0 },
    nikel: existing?.nikel || latest?.nikel || { hma: 0, lme: 0 },
    tembaga: existing?.tembaga || latest?.tembaga || { hma: 0, lme: 0 },
    aluminium: existing?.aluminium || latest?.aluminium || { hma: 0, lme: 0 }
  });

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDate(newDate);
    const found = data.find(d => d.date === newDate);
    if (found) {
      setFormData({
        batubara: found.batubara,
        emas: found.emas,
        nikel: found.nikel,
        tembaga: found.tembaga,
        aluminium: found.aluminium
      });
    }
  };

  const handleInputChange = (commodity: keyof Omit<DailyData, 'id' | 'date'>, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [commodity]: {
        ...prev[commodity],
        [field]: parseFloat(value) || 0
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newData: DailyData = {
      id: existing?.id || crypto.randomUUID?.() || Math.random().toString(),
      date,
      ...formData
    };
    addData(newData);
    alert('Data berhasil disimpan!');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        
        // Cek apakah ada sheet Dataset spesifik, atau ambil yang pertama
        const wsname = wb.SheetNames.includes('Dataset (DO NOT EDIT!)') 
          ? 'Dataset (DO NOT EDIT!)' 
          : wb.SheetNames[0];
        
        const ws = wb.Sheets[wsname];
        const rawData = XLSX.utils.sheet_to_json(ws);
        
        let lastValid = {
          batubara: { hba: 0, ici: 0, ici1: 0 },
          emas: { hma: 0, lbma: 0 },
          nikel: { hma: 0, lme: 0 },
          tembaga: { hma: 0, lme: 0 },
          aluminium: { hma: 0, lme: 0 }
        };

        const importedData: DailyData[] = [];

        rawData.forEach((row: any) => {
          if (!row.Date) return; // Skip rows without date
          
          const hasData = Object.keys(row).some(k => k !== 'Date' && !isNaN(parseFloat(row[k])));
          if (!hasData) return; // Skip rows that are completely #N/A or empty

          const parseVal = (val: any, fallback: number) => {
            const parsed = parseFloat(val);
            return isNaN(parsed) ? fallback : parsed;
          };

          // Konversi format tanggal serial Excel (misal: 44470 -> 2021-10-01)
          let dateStr = new Date().toISOString().split('T')[0];
          if (row.Date) {
            if (typeof row.Date === 'number') {
              const dateObj = new Date((row.Date - 25569) * 86400 * 1000);
              dateStr = dateObj.toISOString().split('T')[0];
            } else {
              try {
                dateStr = new Date(row.Date).toISOString().split('T')[0];
              } catch (e) {
                dateStr = row.Date;
              }
            }
          }

          const current = {
            id: crypto.randomUUID?.() || Math.random().toString(),
            date: dateStr,
            batubara: { 
              hba: parseVal(row['Coal (ESDM)'] || row.Batubara_HBA, lastValid.batubara.hba), 
              ici: parseVal(row['Coal (ICI)'] || row.Batubara_ICI, lastValid.batubara.ici), 
              ici1: parseVal(row['Coal (ICE)'] || row.Batubara_ICI1, lastValid.batubara.ici1) 
            },
            emas: { 
              hma: parseVal(row['Gold (ESDM)'] || row.Emas_HMA, lastValid.emas.hma), 
              lbma: parseVal(row['Gold (LBMA)'] || row.Emas_LBMA, lastValid.emas.lbma) 
            },
            nikel: { 
              hma: parseVal(row['Nickel (ESDM)'] || row.Nikel_HMA, lastValid.nikel.hma), 
              lme: parseVal(row['Nickel (LME)'] || row.Nikel_LME, lastValid.nikel.lme) 
            },
            tembaga: { 
              hma: parseVal(row['Copper (ESDM)'] || row.Tembaga_HMA, lastValid.tembaga.hma), 
              lme: parseVal(row['Copper (LME)'] || row.Tembaga_LME, lastValid.tembaga.lme) 
            },
            aluminium: { 
              hma: parseVal(row['Aluminium (ESDM)'] || row.Aluminium_HMA, lastValid.aluminium.hma), 
              lme: parseVal(row['Aluminium (LME)'] || row.Aluminium_LME, lastValid.aluminium.lme) 
            }
          };
          
          lastValid = current;
          importedData.push(current);
        });

        if (importedData.length > 0) {
          importBulkData(importedData);
          alert(`Berhasil mengimpor ${importedData.length} baris data dari file Excel!`);
          
          const latestImported = importedData[importedData.length - 1]; // Excel biasanya berurutan dari lama ke baru
          setDate(latestImported.date);
          setFormData({
            batubara: latestImported.batubara,
            emas: latestImported.emas,
            nikel: latestImported.nikel,
            tembaga: latestImported.tembaga,
            aluminium: latestImported.aluminium
          });
        } else {
          alert('Tidak ada data yang valid untuk diimpor.');
        }
      } catch (err) {
        alert('Gagal membaca file. Pastikan format kolom sesuai dengan template Excel.');
        console.error(err);
      }
      
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
  };

  const renderInput = (label: string, commodity: keyof Omit<DailyData, 'id' | 'date'>, field: string) => (
    <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '4px', color: 'var(--text-secondary)' }}>{label}</label>
      <input 
        type="number" 
        step="0.01"
        className="input-field" 
        value={(formData as any)[commodity][field]}
        onChange={(e) => handleInputChange(commodity, field, e.target.value)}
      />
    </div>
  );

  return (
    <div className="card" style={{ width: '100%', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Input Data Komoditas</h2>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => fileInputRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', backgroundColor: 'var(--accent-color)', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
            <Upload size={16} /> Import Excel / CSV
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            accept=".xlsx, .xls, .csv" 
            onChange={handleFileUpload} 
          />
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0 -24px 24px -24px' }} />

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '4px' }}>Tanggal Data</label>
          <input 
            type="date" 
            className="input-field" 
            style={{ maxWidth: '200px' }}
            value={date}
            onChange={handleDateChange}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
          <div style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '16px', color: 'var(--c-batubara)' }}>Batubara</h3>
            {renderInput('HBA (ESDM)', 'batubara', 'hba')}
            {renderInput('ICI', 'batubara', 'ici')}
            {renderInput('ICI1 (ICE)', 'batubara', 'ici1')}
          </div>

          <div style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '16px', color: 'var(--c-emas)' }}>Emas</h3>
            {renderInput('HMA (ESDM)', 'emas', 'hma')}
            {renderInput('LBMA', 'emas', 'lbma')}
          </div>

          <div style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '16px', color: 'var(--c-nikel)' }}>Nikel</h3>
            {renderInput('HMA (ESDM)', 'nikel', 'hma')}
            {renderInput('LME', 'nikel', 'lme')}
          </div>

          <div style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '16px', color: 'var(--c-tembaga)' }}>Tembaga</h3>
            {renderInput('HMA (ESDM)', 'tembaga', 'hma')}
            {renderInput('LME', 'tembaga', 'lme')}
          </div>

          <div style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '16px', color: 'var(--c-aluminium)' }}>Aluminium</h3>
            {renderInput('HMA (ESDM)', 'aluminium', 'hma')}
            {renderInput('LME', 'aluminium', 'lme')}
          </div>
        </div>

        <div style={{ marginTop: '24px', textAlign: 'right' }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }}>Simpan Data Manual</button>
        </div>
      </form>
    </div>
  );
};

export default InputData;
