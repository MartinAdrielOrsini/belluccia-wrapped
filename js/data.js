// ============================================================
//  BELLUCCIA WRAPPED 2026 — CONTENIDO EDITABLE
//  Cambiá textos, imágenes y datos acá. No hace falta tocar nada más.
//  Las imágenes van en /img (cuadradas, mínimo 600x600, se recortan en círculo).
// ============================================================

window.WRAPPED = {
  year: "2026",
  brand: "BELLUCCIA",

  intro: {
    linea1: "Este año vimos",
    destacado: "312 trabajos",
    sub: "Los top cuatro están guardados acá.",
  },

  sobre: {
    titulo: ["Tus", "trabajos", "top"],
    pie: "SOBRE DE TARJETAS",
    numeracion: "n.º 1-4",
  },

  // Del 4 al 1: el orden en que aparecen es el inverso al ranking.
  trabajos: [
    {
      puesto: 4,
      titulo: "Afiche Festival",
      autor: "Grupo 3 · Comisión A",
      imagen: "img/trabajo-4.svg",
      codigo: "604",
      frente: [
        { label: "Porcentaje\nde la cursada", valor: "12%" },
        { label: "Votos de\nla cátedra", valor: "38" },
      ],
      dorso: [
        { label: "Primera\nentrega", valor: "14 abr" },
        { label: "Versiones\nimpresas", valor: "9" },
        { label: "Horas de\ntaller", valor: "126" },
        { label: "Poder de\ndiseño", valor: "604", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP1 · Identidad" },
    },
    {
      puesto: 3,
      titulo: "Sistema de señalética",
      autor: "Grupo 7 · Comisión B",
      imagen: "img/trabajo-3.svg",
      codigo: "671",
      frente: [
        { label: "Porcentaje\nde la cursada", valor: "15%" },
        { label: "Votos de\nla cátedra", valor: "44" },
      ],
      dorso: [
        { label: "Primera\nentrega", valor: "2 jun" },
        { label: "Pictogramas\ndibujados", valor: "48" },
        { label: "Horas de\ntaller", valor: "140" },
        { label: "Poder de\ndiseño", valor: "671", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP2 · Sistemas" },
    },
    {
      puesto: 2,
      titulo: "Editorial Ensayo",
      autor: "Grupo 1 · Comisión A",
      imagen: "img/trabajo-2.svg",
      codigo: "742",
      frente: [
        { label: "Porcentaje\nde la cursada", valor: "18%" },
        { label: "Votos de\nla cátedra", valor: "51" },
      ],
      dorso: [
        { label: "Primera\nentrega", valor: "18 ago" },
        { label: "Páginas\ndiagramadas", valor: "64" },
        { label: "Horas de\ntaller", valor: "162" },
        { label: "Poder de\ndiseño", valor: "742", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP3 · Editorial" },
    },
    {
      puesto: 1,
      titulo: "Identidad Cine Digital",
      autor: "Grupo 5 · Comisión B",
      imagen: "img/trabajo-1.svg",
      codigo: "918",
      frente: [
        { label: "Porcentaje\nde la cursada", valor: "24%" },
        { label: "Votos de\nla cátedra", valor: "67" },
      ],
      dorso: [
        { label: "Primera\nentrega", valor: "6 oct" },
        { label: "Piezas del\nsistema", valor: "22" },
        { label: "Horas de\ntaller", valor: "198" },
        { label: "Poder de\ndiseño", valor: "918", sufijo: "/1000" },
      ],
      destacado: { label: "Trabajo práctico", valor: "TP Final" },
      // Texto que aparece arriba de la carta N.º1
      revelacion: {
        titulo: "Tu top trabajo",
        texto: "Le dedicaron <b>198 horas</b> de taller y eso lo pone en el top <b>1%</b> de todo lo que vimos este año.",
      },
    },
  ],

  cierre: {
    titulo: "Gracias por este año",
    texto: "Cátedra Belluccia · Diseño Gráfico 3<br>FADU · UBA · 2026",
  },
};
