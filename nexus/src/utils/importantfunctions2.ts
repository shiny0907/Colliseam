
// Replace spaces with underscores
export function replaceSpaces(inputString: string) {
    // Strip white space from the left and right
    let strippedString = inputString.trim();
    // Replace spaces in between words or characters with underscores
    let replacedString = strippedString.replace(/\s+/g, '_');
    return replacedString;
  }
  
// Replace underscores with spaces
export function replaceUnderscores(inputString: string) {
  // Replace underscores with spaces
  let replacedString = inputString.replace(/_/g, ' ');
  return replacedString;
}

export function openNotifications( open: boolean) {
  if(open) {
    let openNotifications = open;
    return openNotifications
  }
  return false;
}