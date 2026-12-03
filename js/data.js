// ============================================================
//  BELLUCCIA WRAPPED 2026 — CONTENIDO EDITABLE
//  Cambiá textos, imágenes y datos acá. No hace falta tocar nada más.
//  Las imágenes van en /img (cuadradas, mínimo 800x800, se recortan en círculo).
//  Las cartas aparecen en el orden en que están escritas.
// ============================================================

window.WRAPPED = {
  year: "2026",
  brand: "BELLUCCIA",
  comi: "comi 1", // va en el lomo de cada carta

  intro: {
    linea1: "Este año entregaron",
    destacado: "114 trabajos",
    sub: "Los mejores 4 están acá.",
  },

  sobre: {
    titulo: ["Sus", "trabajos", "top"],
    pie: "SOBRE DE TARJETAS",
    comision: "COMISIÓN 1",
    numeracion: "n.º 1-4",
  },

  trabajos: [
    {
      numero: 1,
      titulo: "Bombón Gala",
      autor: "Milagros Assalian",
      imagen: "img/tp1-bombon-gala.jpg",
      poder: 857,
      frente: [
        { label: "Nota", valor: "10" },
        { label: "Trabajo\npráctico", valor: "TP1" },
      ],
      dorso: [
        { label: "Fecha de\nentrega", valor: "21 may" },
        { label: "Horas de\ntaller", valor: "45" },
        { label: "Horas en\nla compu", valor: "77" },
        { label: "Poder de\ndiseño", valor: "857", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP1 Packaging" },
      link: { texto: "Ver Fotos", url: "https://drive.google.com/drive/folders/1A5vcpmmGBlwFHUXhLHXKml04ZikvUOFo" },
    },
    {
      numero: 2,
      titulo: "Raíz",
      autor: "Fred Cedeño",
      imagen: "img/tp2-raiz.jpg",
      poder: 944,
      frente: [
        { label: "Nota", valor: "10" },
        { label: "Trabajo\npráctico", valor: "TP2" },
      ],
      dorso: [
        { label: "Fecha de\nentrega", valor: "13 jul" },
        { label: "Horas de\ntaller", valor: "20" },
        { label: "Horas en\nla compu", valor: "116" },
        { label: "Poder de\ndiseño", valor: "944", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP2 Diseño web" },
      link: { texto: "Ver la web", url: "https://fred-fcp.github.io/Tp2-Web/index.html" },
    },
    {
      numero: 3,
      titulo: "BroteStudio",
      autor: "Agustin Scattolin — Bianca Ruiz Ibarra — Julia Mansilla — Lucas Muñoz",
      imagen: "img/tp3-botanica.jpg",
      poder: 887,
      frente: [
        { label: "Nota", valor: "10" },
        { label: "Trabajo\npráctico", valor: "TP3" },
      ],
      dorso: [
        { label: "Fecha de\nentrega", valor: "28 sep" },
        { label: "Horas de\ntaller", valor: "50" },
        { label: "Horas en\nla compu", valor: "58" },
        { label: "Poder de\ndiseño", valor: "887", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP3 Diseño UX-UI" },
      link: {
        texto: "Ver prototipo",
        url: "https://www.figma.com/proto/DK7dSRwjczWqXhYqjvyCZ5/APP-BOTANICO?node-id=1875-6017&t=V7S04zaOidUSmLft-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1363%3A10822",
      },
    },
    {
      numero: 4,
      titulo: "Fuego Nativo",
      autor: "Paiz Martina",
      imagen: "img/tp4-fuego-nativo.jpg",
      poder: 986,
      frente: [
        { label: "Nota", valor: "10" },
        { label: "Trabajo\npráctico", valor: "TP4" },
      ],
      dorso: [
        { label: "Fecha de\nentrega", valor: "26 nov" },
        { label: "Horas de\ntaller", valor: "45" },
        { label: "Horas en\nla compu", valor: "127" },
        { label: "Poder de\ndiseño", valor: "986", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP4 Evento efímero" },
      link: { texto: "Ver Instagram", url: "https://www.instagram.com/fuegonativo.ba?dmpr=MTd4a3F0N3Nra3JqbA==" },
    },
  ],

  cierre: {
    titulo: "Gracias por este año",
    texto: "Cátedra Belluccia · Diseño Gráfico 3<br>FADU · UBA · 2026",
  },
};
