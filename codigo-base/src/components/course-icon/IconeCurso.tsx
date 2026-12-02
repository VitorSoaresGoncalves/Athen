export function IconeCurso({ titulo }: { titulo: string }) {
  const inicial = titulo.normalize("NFC").match(/[\p{L}\p{N}]/u)?.[0].toLocaleUpperCase("pt-BR") ?? "?";
  return <span aria-hidden="true">{inicial}</span>;
}
