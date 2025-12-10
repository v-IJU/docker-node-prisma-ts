export const parseUniqueArr = (arr: []): number[] => Array.from(new Set(arr.map((id: any) => Number(id)))); 

export const isNumberArray = (arr: any): boolean => Array.isArray(arr) && arr.every((item) => !isNaN(item));

export const isArrayContainSameElements = (arr1: any[], arr2: any[]): boolean => {
  const set1 = new Set(arr1);
  for (const item of arr2) {
    if (set1.has(item)) {
      return true; 
    }
  }
  return false; 
};

export const hasDuplicates = (arr: any[]) => {
  return new Set(arr).size !== arr.length;
};
