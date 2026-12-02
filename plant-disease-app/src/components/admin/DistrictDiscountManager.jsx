import { useEffect, useMemo, useState } from 'react';
import { createDistrictDiscount, deleteDistrictDiscount, getDistrictDiscounts } from '../../services/api';
import { MAHARASHTRA_DISTRICTS } from '../../../shared/maharashtraDistricts.js';
import './DistrictDiscountManager.css';

function DistrictDiscountManager() {
  const [rules, setRules] = useState([]);
  const [district, setDistrict] = useState('');
  const [query, setQuery] = useState('');
  const [percent, setPercent] = useState('10');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadRules() {
    try {
      setRules(await getDistrictDiscounts());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadRules();
  }, []);

  const matches = useMemo(
    () =>
      MAHARASHTRA_DISTRICTS.filter((name) =>
        name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [query]
  );

  async function save(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      await createDistrictDiscount({ district, discountPercent: Number(percent) });
      setMessage(`Discount saved for ${district}.`);
      setDistrict('');
      setQuery('');
      await loadRules();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeRule(rule) {
    try {
      await deleteDistrictDiscount(rule.id);
      setRules((current) => current.filter((item) => item.id !== rule.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <form className="card admin-form" onSubmit={save}>
        <h3>Set a district discount</h3>
        <p className="muted">
          Each district can have one active discount. Saving again replaces its percentage.
        </p>
        <div className="field district-picker">
          <label htmlFor="district-search">Maharashtra district</label>
          <input
            id="district-search"
            role="combobox"
            aria-expanded={open}
            aria-controls="district-options"
            aria-autocomplete="list"
            autoComplete="off"
            value={district || query}
            placeholder="Search or choose a district..."
            onFocus={() => {
              setOpen(true);
              setQuery(district);
            }}
            onChange={(e) => {
              setDistrict('');
              setQuery(e.target.value);
              setOpen(true);
            }}
            required={!district}
          />
          {open && (
            <ul id="district-options" className="district-options" role="listbox">
              {matches.length ? (
                matches.map((name) => (
                  <li key={name} role="option" aria-selected={district === name}>
                    <button
                      type="button"
                      onClick={() => {
                        setDistrict(name);
                        setQuery('');
                        setOpen(false);
                      }}
                    >
                      {name}
                    </button>
                  </li>
                ))
              ) : (
                <li className="district-empty">No district matches</li>
              )}
            </ul>
          )}
          {district && <small>Selected: {district}</small>}
        </div>
        <div className="field">
          <label htmlFor="discount-percent">Discount percentage (1-90%)</label>
          <input
            id="discount-percent"
            type="number"
            min="1"
            max="90"
            step="0.5"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            required
          />
        </div>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <button className="btn" disabled={saving || !district}>
          {saving ? 'Saving...' : 'Save district discount'}
        </button>
      </form>
      <div className="admin-list">
        <h3>Current district discounts</h3>
        {!rules.length && <p className="muted">No district discounts yet.</p>}
        {rules.map((rule) => (
          <div className="admin-row" key={rule.id}>
            <div className="grow">
              <strong>{rule.district}</strong>
            </div>
            <span className="badge">{rule.discountPercent}% off</span>
            <button type="button" className="link-btn" onClick={() => removeRule(rule)}>
              Remove
            </button>
          </div>
        ))}
      </div>
      {open && (
        <button
          className="district-dismiss"
          type="button"
          aria-label="Close district list"
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
}

export default DistrictDiscountManager;