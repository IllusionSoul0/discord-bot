module.exports = (jsonString) => {
  let jsonObject = null;
  const jsonValidString = jsonString.replace(
    /([{,]\s*)([a-zA-Z0-9_]+)\s*:/g,
    '$1"$2":'
  ); // Regex to put "" around the key in the dictionnary to assure that its json parsable
  try {
    jsonObject = JSON.parse(jsonValidString);
  } catch (error) {
    return null;
  }
  return jsonObject;
};
