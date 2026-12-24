/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { Suspense, useRef, useState } from 'react';

import { Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import { FloatingAction } from 'react-native-floating-action';

import type { RichEditor } from 'react-native-pell-rich-editor';
import AddIcon from './components/AddIcon';
import { useNotes } from './database/useNotes.ts';

const actions = [
  {
    name: 'add',
    text: 'Add',
    icon: <AddIcon />,
  },
];

// @ts-expect-error
const TextEditor = React.lazy(() => import('MFTextEditor/text-editor'));
// @ts-expect-error
const NotesList = React.lazy(() => import('MFNotesList/notes-list'));

// Card component with medium border radius, 16px padding, and shadows
const Card = ({ children }: { children: React.ReactNode }) => {
  return <View style={styles.card}>{children}</View>;
};

function App(): React.JSX.Element {
  const { createNote, notes, updateNote } = useNotes();

  const richtext = useRef<RichEditor | null>(null);

  const [selectedNote, setSelectedNote] = useState<any | null>(null);

  const handleAddNote = async () => {
    const content = await richtext.current?.getContentHtml();
    if (selectedNote) {
      await updateNote(selectedNote.id, content || '');
    } else if (content && content.length > 0) {
      await createNote(content);
    }
    richtext.current?.setContentHTML('');
    richtext.current?.dismissKeyboard();
  };

  const handleNotePress = (note: any) => {
    setSelectedNote(note);
    richtext.current?.setContentHTML(note.content);
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 8,
          gap: 16,
        }}
      >
        <Card>
          <Suspense
            fallback={
              <View style={styles.card}>
                <Text>Loading...</Text>
              </View>
            }
          >
            <TextEditor richtext={richtext} />
          </Suspense>
        </Card>
        <Card>
          <Suspense
            fallback={
              <View style={styles.card}>
                <Text>Loading...</Text>
              </View>
            }
          >
            <NotesList notes={notes} onNotePress={handleNotePress} />
          </Suspense>
        </Card>
      </View>
      <View style={styles.actions} pointerEvents="box-none">
        <FloatingAction
          position="right"
          listenKeyboard
          overrideWithAction
          actions={actions}
          onPressItem={handleAddNote}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F3F3',
    paddingTop: Platform.OS === 'ios' ? 60 : StatusBar.currentHeight,
    paddingBottom: 16,
  },
  // On Android, the elevation keeps the button above the cards.
  actions: {
    ...StyleSheet.absoluteFill,
    elevation: 6,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12, // Medium border radius
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5, // For Android shadow
    width: '100%', // Stretch to max width
    height: '50%', // 50% of screen height
    flex: 1,
    justifyContent: 'center',
  },
});

export default App;
