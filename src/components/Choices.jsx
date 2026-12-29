// A row of options where one is chosen, built on radio buttons.
export default function Choices({ legend, name, options, value, onChange, hideLegend = false }) {
  return (
    <fieldset className="choices">
      <legend className={hideLegend ? 'hidden' : undefined}>{legend}</legend>
      {options.map((option) => {
        const { id, label, badge } = typeof option === 'string' ? { id: option, label: option } : option
        return (
          <label key={id}>
            <input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} />
            <span>{label}{badge > 0 && <b className="badge">{badge}</b>}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
