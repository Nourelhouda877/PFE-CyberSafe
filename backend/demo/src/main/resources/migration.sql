-- Migration script to rename PRO to EXPERT in the users table
-- Run this SQL script on your database to update existing data

UPDATE users SET niveau = 'EXPERT' WHERE niveau = 'PRO';