# Letralia TRANSMEDIA

Las historias españolas que cambian de formato. Una novela que se hace serie, un tebeo que llega al cine, una película que acaba en videojuego: las obras se enlazan por adaptación, se reúnen en universos y cada una se mide en cuatro fuentes que nunca se suman: la atención (vistas de Wikipedia), el alcance (número de Wikipedias), el público de su medio (IMDb u Open Library) y el reconocimiento (premios y candidaturas).

Web estática, sin dependencias: abre `index.html` o sirve la carpeta. En línea: <https://letralia.github.io/letralia-transmedia/>

- **Universo**: grupo de obras unidas por adaptación, con al menos dos formatos y una obra española. La obra originaria es la que no se basa en ninguna otra; si hay varias, la más antigua.
- **Enlaces**: los de Wikidata («basado en», «inspirado en», «obra derivada», «serie derivada») y, donde Wikidata calla, el campo «basada en» de las fichas de Wikipedia en español e inglés cuando apunta a otra obra (marcados `WP`).
- **Obra española**: si Wikidata le da país de origen, manda el país; si no, la nacionalidad de quien la firma o el país del estudio desarrollador.
- **Comparación**: cada indicador es un percentil dentro del formato de la obra, para poder leer una novela junto a una serie. Las vistas en bruto solo se comparan entre el original y sus herederos.
- **Público**: de IMDb solo se publican el percentil de votos y la nota en letras (A, 8 o más; B, de 7 a 7,9; C, de 6 a 6,9; D, de 5 a 5,9; E, menos de 5). No incluye votos ni notas.

Los datos están en `datos/obras.csv` y `datos/enlaces.csv`. Fuentes: Wikidata (CC0), Wikipedia (fichas y vistas, Wikimedia), Open Library, IMDb (solo percentiles y letras), Natural Earth (dominio público). Las imágenes se cargan desde Wikipedia y sus derechos son de sus titulares.

Investigador responsable: Wenceslao Arroyo-Machado, INGENIO (CSIC-Universitat Politècnica de València). Con Daniel Torres-Salinas y Ana Gallego Cuiñas. Proyecto LETRAL-IA (PID2023-152400OB-I00), Universidad de Granada.
