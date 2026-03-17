const Alert = ({ msg, type }) => {
  return (
    <div className={`alert ${type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} p-4 rounded-md`}>
      {msg}
    </div>
  );
};

export default Alert;