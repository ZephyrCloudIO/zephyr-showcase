import { View } from 'react-native';
import NotesList from './src/notes-list/notes-list';

const notes = [
  { id: '1', content: '<h1>Sample note</h1>', createdAt: Date.now() },
];

// Shows the exposed module when this mini app runs without the host.
export default function App() {
  return (
    <View style={{ flex: 1, paddingTop: 60 }}>
      <NotesList notes={notes} onNotePress={() => {}} />
    </View>
  );
}
