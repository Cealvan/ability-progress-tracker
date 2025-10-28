export const calculateAge = (dob: string): { years: number, months: number } => {
  const birthDate = new Date(dob);
  // Ensure we account for timezone differences by using UTC dates
  const birthDateUTC = new Date(birthDate.getUTCFullYear(), birthDate.getUTCMonth(), birthDate.getUTCDate());

  const today = new Date();
  const todayUTC = new Date(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());

  if (isNaN(birthDateUTC.getTime())) {
    return { years: 0, months: 0 };
  }
  
  let years = todayUTC.getFullYear() - birthDateUTC.getFullYear();
  let months = todayUTC.getMonth() - birthDateUTC.getMonth();
  
  if (months < 0 || (months === 0 && todayUTC.getDate() < birthDateUTC.getDate())) {
    years--;
    months += 12;
  }
  
  return { years, months };
};
