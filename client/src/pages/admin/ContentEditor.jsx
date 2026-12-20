import { useEffect, useState } from 'react';
import api from '../../api/axios';

const caseGroups = { visibleTestCases: 'Visible test cases', hiddenTestCases: 'Hidden test cases' };
const fields = { input: 'Input', expectedOutput: 'Expected output', explanation: 'Explanation' };

export default function ContentEditor({ videos }) {
  const path = videos ? '/topics' : '/problems';
  const [items, setItems] = useState(null);
  const [selected, select] = useState('');
  const [changes, setChanges] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const item = items?.find(row => row._id === selected);

  useEffect(() => {
    const controller = new AbortController();
    api.get(videos ? '/topics/all' : '/problems', { signal: controller.signal })
      .then(({ data }) => setItems(data.data))
      .catch(() => { if (!controller.signal.aborted) setMessage('Could not load content. Close and reopen to retry.'); });
    return () => controller.abort();
  }, [videos]);

  function edit(field, value) {
    setChanges(previous => ({ ...previous, [field]: value }));
    setMessage('');
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = videos ? changes : { ...changes, expectedUpdatedAt: item.updatedAt };
      const { data } = await api.put(path + '/' + selected, payload);
      setItems(rows => rows.map(row => row._id === selected ? { ...row, ...changes, updatedAt: data.data.updatedAt } : row));
      setChanges({});
      setMessage('Changes saved.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not save changes. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="mb-6 rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
      <fieldset disabled={saving} className="space-y-4">
        <legend className="mb-3 text-xl font-bold">{videos ? 'Edit topic video' : 'Edit question test cases'}</legend>
        <label className="block">{videos ? 'Topic' : 'Question'}
          <select className="input block w-full" value={selected} onChange={event => {
            select(event.target.value);
            setChanges({});
            setMessage('');
          }}>
            <option value="">{items ? (items.length ? 'Select an item' : 'No items available') : 'Loading…'}</option>
            {items?.map(row => <option key={row._id} value={row._id}>{[row.domainId?.name || row.domain?.name, row.title].filter(Boolean).join(' / ')}</option>)}
          </select>
        </label>
        {item && videos && <label className="block">YouTube video link
          <input type="url" pattern="https?://.+" className="input block w-full" value={changes.youtubeLink ?? item.youtubeLink ?? ''}
            onChange={event => edit('youtubeLink', event.target.value)} />
        </label>}
        {item && !videos && Object.entries(caseGroups).map(([group, label]) => {
          const cases = changes[group] ?? item[group] ?? [];
          return <fieldset key={group} className="space-y-3">
            <legend className="font-bold">{label}</legend>
            {cases.map((entry, index) => <fieldset key={index} className="rounded-xl border border-[var(--border)] p-3">
              <legend>Case {index + 1}</legend>
              {Object.entries(fields).map(([field, title]) => <label key={field} className="block text-sm">{title}
                <textarea className="input block w-full" rows={2} value={entry[field] ?? ''}
                  onChange={event => edit(group, cases.map((row, i) => i === index ? { ...row, [field]: event.target.value } : row))} />
              </label>)}
              <button type="button" className="btn-secondary mt-2" onClick={() => edit(group, cases.filter((_, i) => i !== index))}>Remove case</button>
            </fieldset>)}
            <button type="button" className="btn-secondary" onClick={() => edit(group, [...cases, { input: '', expectedOutput: '', explanation: '' }])}>Add {label === caseGroups.visibleTestCases ? 'visible' : 'hidden'} case</button>
          </fieldset>;
        })}
        {item && <button className="btn-primary" disabled={!Object.keys(changes).length}>{saving ? 'Saving…' : 'Save changes'}</button>}
      </fieldset>
      <p role="status">{message}</p>
    </form>
  );
}
