
UPDATE personnel 
SET can_manage = TRUE 
WHERE (is_supervisor = TRUE) 
   OR (rank = '1º SGT PM' AND name = 'JULIANO MACHADO DOS PASSOS')
   OR (rank = 'CB PM' AND name = 'CRISTIANO GUIRALDI')
   OR (rank = 'SD PM' AND name = 'JONATHAN HENRIQUE DOS SANTOS');
