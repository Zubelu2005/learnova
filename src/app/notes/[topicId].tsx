// A topic's study notes. They are part of the app, so they open without
// data, and the download button turns them into a PDF to keep, print or
// share. If the team has made its own PDF for the topic, it is offered too.

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, View } from 'react-native';

import { Markdown } from '@/components/Markdown';
import { T } from '@/components/Text';
import { BackButton, Button, CircleButton, Screen, TitlePill, TopBar } from '@/components/ui';
import { getTopic, isSampleSubject, questionsForTopic, SUBJECTS } from '@/content';
import { saveNotesAsPdf, shareNotesPdf, type NotesDocument } from '@/lib/notes-pdf';
import { themed, useColors } from '@/theme/theme';

export default function NotesScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = getTopic(topicId);
  const notes = topic?.lesson?.notes;
  const [problem, setProblem] = useState<string | null>(null);
  const colors = useColors();
  const styles = useStyles();

  if (!topic || !notes) {
    return (
      <Screen>
        <TopBar left={<BackButton fallback="/subjects" />} title={<TitlePill title="Study notes" />} />
        <T size={16}>{topic ? 'The notes for this topic are coming soon.' : 'Topic not found.'}</T>
      </Screen>
    );
  }

  const subject = SUBJECTS[topic.subjectId];
  const sample = isSampleSubject(topic.subjectId);
  const hasVideo = !!topic.lesson?.video;
  const hasQuestions = questionsForTopic(topic.id).length > 0;

  const doc: NotesDocument = { title: topic.name, subject: subject.name, body: notes.body, sample };

  const savePdf = async () => {
    setProblem(null);
    try {
      const opened = await saveNotesAsPdf(doc);
      if (!opened) setProblem('Your browser blocked the PDF. Allow pop-ups for this page and try again.');
    } catch {
      setProblem('The PDF couldn’t be made. Please try again.');
    }
  };

  const sharePdf = async () => {
    setProblem(null);
    try {
      await shareNotesPdf(doc);
    } catch {
      setProblem('The PDF couldn’t be shared. Please try again.');
    }
  };

  // An iPhone saves and shares from one sheet; Android has a separate share sheet.
  const saveTitle = Platform.OS === 'ios' ? 'Save or share as PDF' : 'Save as PDF';

  return (
    <Screen
      gap={14}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {hasVideo ? (
            <Button
              kind="light"
              title="Watch the video"
              style={{ flex: 1 }}
              onPress={() => router.replace({ pathname: '/video/[topicId]', params: { topicId: topic.id } })}
            />
          ) : null}
          <Button
            title={hasQuestions ? 'Practise' : 'Questions coming soon'}
            icon={hasQuestions ? 'arrowRight' : undefined}
            disabled={!hasQuestions}
            style={{ flex: 1 }}
            onPress={() => router.replace({ pathname: '/practice', params: { kind: 'topic_set', topicId: topic.id } })}
          />
        </View>
      }
    >
      <TopBar
        left={<BackButton label={`Back to ${topic.name}`} fallback="/subjects" />}
        title={<TitlePill title="Study notes" />}
        right={<CircleButton icon="download" label={`${saveTitle}: these notes`} onPress={savePdf} />}
      />

      <View style={{ gap: 4 }}>
        <T size={22} lh={28} weight="bold" style={{ letterSpacing: -0.2 }} accessibilityRole="header">
          {topic.name}
        </T>
        <T size={13} color={colors.muted}>
          {subject.name} · works offline
        </T>
      </View>

      <View style={styles.page}>
        <T size={12} weight="semibold" color={colors.muted}>
          Learnova notes · {subject.name}
        </T>
        <Markdown text={notes.body} size={15} gap={8} />
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button kind="light" title={saveTitle} icon="download" onPress={savePdf} height={48} style={{ flex: 1 }} />
        {Platform.OS === 'android' ? <Button kind="light" title="Share" onPress={sharePdf} height={48} style={{ flex: 1 }} /> : null}
      </View>
      {problem ? (
        <T size={13} lh={19} color={colors.wrongText}>
          {problem}
        </T>
      ) : null}
      {notes.pdfUrl ? (
        <Button
          kind="light"
          title="Open the full PDF (needs data)"
          onPress={() => Linking.openURL(notes.pdfUrl!).catch(() => setProblem('The PDF link couldn’t be opened.'))}
          height={48}
        />
      ) : null}

      {sample ? (
        <T size={12} lh={17} color={colors.muted}>
          Sample notes written for testing. A subject teacher must check them before students rely on them.
        </T>
      ) : null}
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  // Looks like a sheet of paper on the green ground.
  page: {
    gap: 12,
    paddingVertical: 22,
    paddingHorizontal: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.dot,
    borderRadius: 8,
  },
}));
