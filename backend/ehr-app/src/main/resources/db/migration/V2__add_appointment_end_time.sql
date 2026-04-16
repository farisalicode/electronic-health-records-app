-- V2: Add end_time to appointments table
ALTER TABLE appointments
ADD COLUMN end_time TIMESTAMP(6);

-- Since this is a new column being added to an existing table with data,
-- we can optionally set default values based on existing appointment times
-- For example, adding 30 minutes to each appointment:
UPDATE appointments
SET end_time = (appointment_time + INTERVAL '30 minutes')
WHERE end_time IS NULL AND appointment_time IS NOT NULL;

-- Add a comment on the column
COMMENT ON COLUMN appointments.end_time IS 'The end time of the appointment, used to track available time slots';

-- Also update the appointment_time column to TIMESTAMP(6) for consistency
ALTER TABLE appointments 
ALTER COLUMN appointment_time TYPE TIMESTAMP(6); 
