import React, { useState, useCallback } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import type { RichTextContent, RichTextNode } from '@task-tree/shared';

interface RichTextEditorProps {
  content?: RichTextContent;
  onChange?: (content: RichTextContent) => void;
  placeholder?: string;
}

/** Convert a RichTextContent document to plain text for editing. */
function contentToText(doc: RichTextContent): string {
  const lines: string[] = [];
  for (const node of doc.content) {
    lines.push(nodeToText(node));
  }
  return lines.join('\n');
}

function nodeToText(node: RichTextNode): string {
  if (node.text) return node.text;
  if (node.content) return node.content.map(nodeToText).join('');
  return '';
}

/** Convert plain text back to a RichTextContent document. */
function textToContent(text: string): RichTextContent {
  const lines = text.split('\n');
  const content: RichTextNode[] = lines.map((line) => ({
    type: 'paragraph',
    content: line ? [{ type: 'text', text: line }] : undefined,
  }));
  return { type: 'doc', content };
}

type FormatType = 'bold' | 'italic';

export default function RichTextEditor({
  content,
  onChange,
  placeholder,
}: RichTextEditorProps) {
  const [text, setText] = useState(
    content ? contentToText(content) : '',
  );
  const [activeFormats, setActiveFormats] = useState<Set<FormatType>>(
    new Set(),
  );

  const handleChange = useCallback(
    (newText: string) => {
      setText(newText);
      onChange?.(textToContent(newText));
    },
    [onChange],
  );

  const toggleFormat = useCallback((format: FormatType) => {
    setActiveFormats((prev) => {
      const next = new Set(prev);
      if (next.has(format)) {
        next.delete(format);
      } else {
        next.add(format);
      }
      return next;
    });
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.toolbar}
        contentContainerStyle={styles.toolbarContent}
      >
        <TouchableOpacity
          style={[
            styles.button,
            activeFormats.has('bold') && styles.buttonActive,
          ]}
          onPress={() => toggleFormat('bold')}
        >
          <Text
            style={[
              styles.buttonText,
              activeFormats.has('bold') && styles.buttonTextActive,
            ]}
          >
            Bold
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button,
            activeFormats.has('italic') && styles.buttonActive,
          ]}
          onPress={() => toggleFormat('italic')}
        >
          <Text
            style={[
              styles.buttonText,
              activeFormats.has('italic') && styles.buttonTextActive,
            ]}
          >
            Italic
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={handleChange}
        placeholder={placeholder ?? 'Start typing...'}
        multiline
        textAlignVertical="top"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
  },
  toolbar: {
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  toolbarContent: {
    flexDirection: 'row',
    gap: 4,
    padding: 8,
  },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: '#f3f4f6',
  },
  buttonActive: {
    backgroundColor: '#374151',
  },
  buttonText: {
    fontSize: 13,
    color: '#374151',
  },
  buttonTextActive: {
    color: '#ffffff',
  },
  input: {
    minHeight: 120,
    padding: 12,
    fontSize: 15,
    lineHeight: 22,
  },
});
