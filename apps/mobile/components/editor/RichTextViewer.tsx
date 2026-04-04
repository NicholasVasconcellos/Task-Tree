import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { RichTextContent, RichTextNode } from '@task-tree/shared';

interface RichTextViewerProps {
  content: RichTextContent;
}

/** Render a RichTextNode tree into React Native Text elements. */
function renderNode(node: RichTextNode, key: number): React.JSX.Element | null {
  // Text leaf node
  if (node.type === 'text' && node.text) {
    let style: object = {};
    if (node.marks) {
      for (const mark of node.marks) {
        if (mark.type === 'bold') style = { ...style, fontWeight: 'bold' as const };
        if (mark.type === 'italic') style = { ...style, fontStyle: 'italic' as const };
        if (mark.type === 'code')
          style = { ...style, fontFamily: 'monospace', backgroundColor: '#f3f4f6' };
      }
    }
    return (
      <Text key={key} style={style}>
        {node.text}
      </Text>
    );
  }

  const children = node.content?.map((child, i) => renderNode(child, i));

  switch (node.type) {
    case 'heading': {
      const level = (node.attrs?.level as number) ?? 1;
      const fontSize = level === 1 ? 22 : level === 2 ? 18 : 15;
      return (
        <Text key={key} style={[styles.block, { fontSize, fontWeight: 'bold' }]}>
          {children}
        </Text>
      );
    }
    case 'paragraph':
      return (
        <Text key={key} style={styles.block}>
          {children}
        </Text>
      );
    case 'bulletList':
    case 'orderedList':
      return <View key={key}>{children}</View>;
    case 'listItem':
      return (
        <View key={key} style={styles.listItem}>
          <Text style={styles.bullet}>{'\u2022'} </Text>
          <Text style={styles.listItemText}>{children}</Text>
        </View>
      );
    case 'codeBlock':
      return (
        <View key={key} style={styles.codeBlock}>
          <Text style={styles.codeText}>{children}</Text>
        </View>
      );
    default:
      return <Text key={key}>{children}</Text>;
  }
}

export default function RichTextViewer({ content }: RichTextViewerProps) {
  return (
    <View style={styles.container}>
      {content.content.map((node, i) => renderNode(node, i))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
  },
  block: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
    color: '#1f2937',
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingLeft: 8,
  },
  bullet: {
    fontSize: 15,
    color: '#6b7280',
  },
  listItemText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#1f2937',
  },
  codeBlock: {
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#1f2937',
  },
});
