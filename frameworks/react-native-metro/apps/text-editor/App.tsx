import { useRef } from 'react';
import { View } from 'react-native';
import type { RichEditor } from 'react-native-pell-rich-editor';
import TextEditor from './src/text-editor/text-editor';

// Shows the exposed module when this mini app runs without the host.
export default function App() {
  const richtext = useRef<RichEditor>(null);
  return (
    <View style={{ flex: 1, paddingTop: 60 }}>
      <TextEditor richtext={richtext} />
    </View>
  );
}
