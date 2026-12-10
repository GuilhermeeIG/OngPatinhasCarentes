-- Fotos dos animais de exemplo. Os arquivos ficam no front, em ui/public/animais/,
-- e o caminho e relativo ao site (ex.: /animais/thor.jpg).
UPDATE animal SET photo_url = '/animais/mel.jpg'     WHERE name = 'Mel'     AND photo_url IS NULL;
UPDATE animal SET photo_url = '/animais/thor.jpg'    WHERE name = 'Thor'    AND photo_url IS NULL;
UPDATE animal SET photo_url = '/animais/frajola.jpg' WHERE name = 'Frajola' AND photo_url IS NULL;
UPDATE animal SET photo_url = '/animais/nina.jpg'    WHERE name = 'Nina'    AND photo_url IS NULL;
UPDATE animal SET photo_url = '/animais/bidu.jpg'    WHERE name = 'Bidu'    AND photo_url IS NULL;
