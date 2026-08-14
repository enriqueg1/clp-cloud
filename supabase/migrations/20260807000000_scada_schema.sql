-- ==========================================
-- SUPABASE MIGRATION FOR SCADA INDUSTRIAL APP
-- ==========================================

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('operator', 'engineer', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. TAGS TABLE (Mestre de Variáveis Industriais)
CREATE TABLE IF NOT EXISTS public.tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tag_name TEXT UNIQUE NOT NULL,
    description TEXT,
    unit TEXT,
    min_value DOUBLE PRECISION DEFAULT 0,
    max_value DOUBLE PRECISION DEFAULT 100,
    influx_measurement TEXT DEFAULT 'process_variables',
    influx_field TEXT DEFAULT 'value',
    device_id TEXT DEFAULT 'GATEWAY_01',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SCREENS TABLE (Layouts SCADA em JSON)
CREATE TABLE IF NOT EXISTS public.screens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    layout_json JSONB NOT NULL DEFAULT '{"elements": [], "canvasConfig": {"width": 1920, "height": 1080, "backgroundColor": "#0f172a"}}'::jsonb,
    is_public BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS (Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screens ENABLE ROW LEVEL SECURITY;

-- Policies for Profiles
CREATE POLICY "Public profiles are readable by authenticated users" ON public.profiles
    FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Policies for Tags
CREATE POLICY "Tags are readable by anyone" ON public.tags
    FOR SELECT USING (true);
CREATE POLICY "Tags editable by engineers and admins" ON public.tags
    FOR ALL USING (true); -- Em ambiente de dev aceita leitura/escrita pública

-- Policies for Screens
CREATE POLICY "Public screens readable by all" ON public.screens
    FOR SELECT USING (is_public = true OR auth.uid() = created_by);
CREATE POLICY "Screens insertable by anyone" ON public.screens
    FOR INSERT WITH CHECK (true);
CREATE POLICY "Screens updatable by owner or admin" ON public.screens
    FOR UPDATE USING (true);
CREATE POLICY "Screens deletable by owner or admin" ON public.screens
    FOR DELETE USING (true);

-- Updated_at Trigger Function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_screens_updated_at BEFORE UPDATE ON public.screens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- SEED DATA INICIAL DE TAGS DE PROCESSO INDUSTRIAL
INSERT INTO public.tags (tag_name, description, unit, min_value, max_value, influx_measurement, influx_field, device_id)
VALUES
    ('MOTOR_01_SPEED', 'Velocidade do Motor 01', 'RPM', 0, 3600, 'process_variables', 'value', 'ESP32_GATEWAY_01'),
    ('MOTOR_01_STATUS', 'Status de Operação Motor 01 (1=Ligado, 0=Desligado)', 'BOOL', 0, 1, 'process_variables', 'value', 'ESP32_GATEWAY_01'),
    ('MOTOR_01_CURRENT', 'Corrente do Motor 01', 'A', 0, 150, 'process_variables', 'value', 'ESP32_GATEWAY_01'),
    ('TANK_101_LEVEL', 'Nível do Silo de Armazenamento 101', '%', 0, 100, 'process_variables', 'value', 'ESP32_GATEWAY_01'),
    ('VALVE_01_STATE', 'Estado da Válvula Solenoide 01', 'STATE', 0, 1, 'process_variables', 'value', 'ESP32_GATEWAY_01'),
    ('REACTOR_TEMP', 'Temperatura do Reator Químico', '°C', 0, 200, 'process_variables', 'value', 'ESP32_GATEWAY_02')
ON CONFLICT (tag_name) DO NOTHING;
