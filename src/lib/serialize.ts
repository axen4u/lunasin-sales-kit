export function serializePrisma<T>(obj: T): any {
  if (obj === null || obj === undefined) return obj;

  // Detect Prisma Decimal class or any object exposing a .toNumber() method
  if (
    typeof obj === "object" &&
    (obj.constructor?.name === "Decimal" || typeof (obj as any).toNumber === "function")
  ) {
    return (obj as any).toNumber();
  }

  if (obj instanceof Date) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(serializePrisma);
  }

  if (typeof obj === "object") {
    const newObj: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        newObj[key] = serializePrisma(obj[key]);
      }
    }
    return newObj;
  }

  return obj;
}
