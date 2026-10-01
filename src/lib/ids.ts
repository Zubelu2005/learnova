import { randomUUID } from 'expo-crypto';

// Ids are made on the phone so practice works offline and a re-sent
// answer is recognised as a duplicate by the server.
export const newId = (): string => randomUUID();
