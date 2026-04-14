-- Update existing component images to use placehold.co instead of via.placeholder.com
-- Note: In this project, the components table is in the "components" schema
UPDATE "components"."components" 
SET image = REPLACE(image, 'via.placeholder.com', 'placehold.co')
WHERE image LIKE '%via.placeholder.com%';
