export default function FormField({ label, id, error, ...inputProps }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} {...inputProps} aria-invalid={!!error} />
      {error && <span className="form-field__error">{error}</span>}
    </div>
  )
}
