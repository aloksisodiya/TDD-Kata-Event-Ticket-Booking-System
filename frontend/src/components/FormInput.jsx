export default function FormInput({ label, type = 'text', className = '', ...props }) {
  return (
    <label className={`form-field ${className}`}>
      <span>{label}</span>
      <input type={type} {...props} />
    </label>
  )
}
