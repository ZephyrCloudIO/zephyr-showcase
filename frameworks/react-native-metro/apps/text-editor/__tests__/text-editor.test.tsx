import { createRef } from 'react';
import type { RichEditor } from 'react-native-pell-rich-editor';
import ReactTestRenderer from 'react-test-renderer';
import TextEditor from '../src/text-editor/text-editor';

// The WebView needs a native module that Jest does not have.
jest.mock('react-native-webview', () => ({ WebView: 'WebView' }));

test('gives the host a ref to the editor', async () => {
  const richtext = createRef<RichEditor>();

  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<TextEditor richtext={richtext} />);
  });

  expect(richtext.current).not.toBeNull();
});
