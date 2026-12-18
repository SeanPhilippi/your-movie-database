const slugify = text =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const moviePath = ({ id, title, year }) => `/movies/${id}/${slugify(`${title} ${year}`)}`;

export default moviePath;
