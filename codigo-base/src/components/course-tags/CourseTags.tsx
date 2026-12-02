import { useEffect, useState } from 'react';
import { courseTagRepository } from '../../data/repositories';
import type { Database } from '../../types/database';
import './CourseTags.css';

type Tag = Database['public']['Tables']['course_tags']['Row'];

export function CourseTags({ value, onChange, disabled = false }: {
  value: string[]; onChange: (tags: string[]) => void; disabled?: boolean;
}) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    courseTagRepository.listar().then(result => {
      if (!cancelled) setTags(result);
    }).catch(() => {
      if (!cancelled) setError('Não foi possível carregar as tags.');
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [retry]);

  const unavailable = loading || error ? [] : value.filter(name => !tags.some(tag => tag.name === name));
  return <fieldset className="course-tags" disabled={disabled}>
    <legend>Tags</legend>
    <p>Selecione os temas e o nível do curso.</p>
    {loading ? <p role="status">Carregando tags...</p> : error ? <div role="alert">{error} <button type="button" onClick={() => { setLoading(true); setError(''); setRetry(current => current + 1); }}>Recarregar tags</button></div> : <div className="course-tags__options">
      {tags.map(tag => <label key={tag.name}>
        <input type="checkbox" checked={value.includes(tag.name)} onChange={event => onChange(event.target.checked ? [...new Set([...value, tag.name])] : value.filter(name => name !== tag.name))} />
        <span>{tag.label}</span>
      </label>)}
    </div>}
    {unavailable.length > 0 && <div role="alert">Tags antigas indisponíveis. Remova-as e escolha opções da lista.
      {unavailable.map(name => <button key={name} type="button" onClick={() => onChange(value.filter(tag => tag !== name))}>Remover tag indisponível {name}</button>)}
    </div>}
  </fieldset>;
}
