-- V1: Fix doctor_availability table - convert string columns to timestamp and remove day_of_week

-- First, handle the conversion of start_time and end_time columns from string to timestamp
DO $$
DECLARE
    start_time_type TEXT;
    end_time_type TEXT;
    day_of_week_exists BOOLEAN;
BEGIN
    -- Check if the table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doctor_availability') THEN
        -- Get the data types of the columns
        SELECT data_type INTO start_time_type
        FROM information_schema.columns
        WHERE table_name = 'doctor_availability' AND column_name = 'start_time';
        
        SELECT data_type INTO end_time_type
        FROM information_schema.columns
        WHERE table_name = 'doctor_availability' AND column_name = 'end_time';
        
        -- Check if day_of_week column exists
        SELECT EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_name = 'doctor_availability' AND column_name = 'day_of_week'
        ) INTO day_of_week_exists;
        
        -- If the columns exist and are character types (not timestamp already)
        IF start_time_type IN ('character varying', 'text') THEN
            -- Add new timestamp columns
            ALTER TABLE doctor_availability ADD COLUMN IF NOT EXISTS start_time_new TIMESTAMP(6);
            ALTER TABLE doctor_availability ADD COLUMN IF NOT EXISTS end_time_new TIMESTAMP(6);
            
            -- Try to convert the data if there's any
            BEGIN
                -- Try direct conversion first
                UPDATE doctor_availability 
                SET start_time_new = start_time::TIMESTAMP(6)
                WHERE start_time IS NOT NULL;
                
                UPDATE doctor_availability 
                SET end_time_new = end_time::TIMESTAMP(6)
                WHERE end_time IS NOT NULL;
            EXCEPTION WHEN OTHERS THEN
                -- If direct conversion fails, we'll keep the columns empty
                -- The application will handle creating new data with the correct types
                RAISE NOTICE 'Could not convert existing time data. New data will use timestamp format.';
            END;
            
            -- Drop the old string columns
            ALTER TABLE doctor_availability DROP COLUMN start_time;
            ALTER TABLE doctor_availability DROP COLUMN end_time;
            
            -- Rename the new columns to the original names
            ALTER TABLE doctor_availability RENAME COLUMN start_time_new TO start_time;
            ALTER TABLE doctor_availability RENAME COLUMN end_time_new TO end_time;
        END IF;
        
        -- If day_of_week column exists, drop it as it's no longer needed
        IF day_of_week_exists THEN
            ALTER TABLE doctor_availability DROP COLUMN day_of_week;
        END IF;
        
        -- Make sure start_time and end_time have the correct type
        ALTER TABLE doctor_availability ALTER COLUMN start_time TYPE TIMESTAMP(6) USING start_time::TIMESTAMP(6);
        ALTER TABLE doctor_availability ALTER COLUMN end_time TYPE TIMESTAMP(6) USING end_time::TIMESTAMP(6);
    END IF;
END $$; 