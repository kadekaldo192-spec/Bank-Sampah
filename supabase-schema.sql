-- =============================================
-- SCHEMA: Pencatatan Setoran Sampah
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: nasabah (customers)
CREATE TABLE IF NOT EXISTS nasabah (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  alamat TEXT,
  no_hp VARCHAR(20),
  rt_rw VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: jenis_sampah (waste types)
CREATE TABLE IF NOT EXISTS jenis_sampah (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  kategori VARCHAR(50) NOT NULL CHECK (kategori IN ('organik', 'anorganik', 'B3', 'elektronik', 'lainnya')),
  satuan VARCHAR(20) NOT NULL DEFAULT 'kg',
  harga_per_satuan DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: setoran (deposits)
CREATE TABLE IF NOT EXISTS setoran (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nasabah_id UUID REFERENCES nasabah(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  total_berat DECIMAL(10, 3),
  total_nilai DECIMAL(12, 2),
  catatan TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'diterima', 'ditolak')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: detail_setoran (deposit items)
CREATE TABLE IF NOT EXISTS detail_setoran (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  setoran_id UUID REFERENCES setoran(id) ON DELETE CASCADE,
  jenis_sampah_id UUID REFERENCES jenis_sampah(id),
  berat DECIMAL(10, 3) NOT NULL,
  harga_satuan DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger to update total on setoran
CREATE OR REPLACE FUNCTION update_setoran_total()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE setoran SET
    total_berat = (SELECT COALESCE(SUM(berat), 0) FROM detail_setoran WHERE setoran_id = NEW.setoran_id),
    total_nilai = (SELECT COALESCE(SUM(subtotal), 0) FROM detail_setoran WHERE setoran_id = NEW.setoran_id),
    updated_at = NOW()
  WHERE id = NEW.setoran_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_setoran_total
AFTER INSERT OR UPDATE OR DELETE ON detail_setoran
FOR EACH ROW EXECUTE FUNCTION update_setoran_total();

-- Seed data: jenis sampah
INSERT INTO jenis_sampah (nama, kategori, satuan, harga_per_satuan) VALUES
  ('Kardus / Karton', 'anorganik', 'kg', 2000),
  ('Kertas HVS', 'anorganik', 'kg', 1500),
  ('Botol Plastik PET', 'anorganik', 'kg', 5000),
  ('Plastik Keras (HDPE)', 'anorganik', 'kg', 3000),
  ('Kaleng Besi', 'anorganik', 'kg', 1000),
  ('Kaleng Aluminium', 'anorganik', 'kg', 8000),
  ('Besi Tua', 'anorganik', 'kg', 2500),
  ('Tembaga', 'anorganik', 'kg', 55000),
  ('Kabel Listrik', 'anorganik', 'kg', 12000),
  ('Botol Kaca', 'anorganik', 'kg', 500),
  ('Sampah Organik', 'organik', 'kg', 200),
  ('Minyak Jelantah', 'B3', 'liter', 5000),
  ('Baterai Bekas', 'B3', 'kg', 500),
  ('Handphone Bekas', 'elektronik', 'unit', 20000);

-- Enable Row Level Security
ALTER TABLE nasabah ENABLE ROW LEVEL SECURITY;
ALTER TABLE jenis_sampah ENABLE ROW LEVEL SECURITY;
ALTER TABLE setoran ENABLE ROW LEVEL SECURITY;
ALTER TABLE detail_setoran ENABLE ROW LEVEL SECURITY;

-- Policies: allow all for authenticated users (adjust as needed)
CREATE POLICY "Allow all for authenticated" ON nasabah FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON jenis_sampah FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON setoran FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON detail_setoran FOR ALL USING (true);
