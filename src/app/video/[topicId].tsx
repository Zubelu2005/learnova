// A topic's video lesson: the player, what it costs in data, and the parts
// of the lesson to jump to. The video is either on YouTube (played with
// YouTube's own player) or a video file (played with the app's player).

import { useEventListener } from 'expo';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { T } from '@/components/Text';
import { BackButton, Bubble, Button, Card, Screen, TitlePill, TopBar } from '@/components/ui';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { getTopic, questionsForTopic, SUBJECTS } from '@/content';
import { clock, howLong, isOnPhone, megabytes, youtubeId } from '@/lib/lesson';
import { themed, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

export default function VideoLessonScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = getTopic(topicId);
  const video = topic?.lesson?.video;
  const [now, setNow] = useState(0);
  const colors = useColors();
  const styles = useStyles();

  const youtube = video ? youtubeId(video) : null;

  // The file player is made even when there is no file (no video at all, or
  // a YouTube one), so the hooks always run in the same order; it just has
  // nothing to play.
  const player = useVideoPlayer((youtube ? null : video?.file) ?? null, (p) => {
    p.timeUpdateEventInterval = 0.5;
    // A lesson with no sound is played muted, so it doesn't stop music the student has on.
    p.muted = !!video?.silent;
  });
  useEventListener(player, 'timeUpdate', ({ currentTime }) => setNow(currentTime));

  if (!topic || !video || (!youtube && video.file === undefined)) {
    return (
      <Screen>
        <TopBar left={<BackButton fallback="/subjects" />} title={<TitlePill title="Video lesson" />} />
        <T size={16}>{topic ? 'The video lesson for this topic is coming soon.' : 'Topic not found.'}</T>
      </Screen>
    );
  }

  const subject = SUBJECTS[topic.subjectId];
  // Jumping to a part of the lesson only works with video files for now.
  const chapters = youtube ? [] : video.chapters ?? [];
  // The part being played: the last one that starts at or before the current time.
  const current = chapters.reduce((found, c, i) => (c.atSec <= now + 0.25 ? i : found), 0);
  const onPhone = isOnPhone(video);
  const hasNotes = !!topic.lesson?.notes;
  const hasQuestions = questionsForTopic(topic.id).length > 0;
  const practise = () => router.replace({ pathname: '/practice', params: { kind: 'topic_set', topicId: topic.id } });

  return (
    <Screen
      gap={14}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {hasNotes ? (
            <Button
              kind="light"
              title="Read the notes"
              style={{ flex: 1 }}
              onPress={() => router.replace({ pathname: '/notes/[topicId]', params: { topicId: topic.id } })}
            />
          ) : null}
          <Button
            title={hasQuestions ? 'Practise' : 'Questions coming soon'}
            icon={hasQuestions ? 'arrowRight' : undefined}
            disabled={!hasQuestions}
            style={{ flex: 1 }}
            onPress={practise}
          />
        </View>
      }
    >
      <TopBar left={<BackButton label={`Back to ${topic.name}`} fallback="/subjects" />} title={<TitlePill title="Video lesson" />} />

      {youtube ? (
        // YouTube asks for a player at least 200 by 200, with nothing drawn
        // over it, so this one runs edge to edge with square corners.
        <View style={styles.youtube}>
          <YouTubePlayer id={youtube} title={video.title} />
        </View>
      ) : (
        <View style={styles.frame}>
          {/* textureView lets Android clip the video to the rounded frame. */}
          <VideoView
            player={player}
            style={styles.player}
            nativeControls
            contentFit="contain"
            fullscreenOptions={{ enable: true }}
            surfaceType="textureView"
          />
        </View>
      )}

      <View style={{ gap: 4 }}>
        <T size={22} lh={28} weight="bold" style={{ letterSpacing: -0.2 }} accessibilityRole="header">
          {video.title}
        </T>
        <T size={13} color={colors.muted}>
          {[video.durationSec ? howLong(video.durationSec) : null, subject.name, topic.name].filter(Boolean).join(' · ')}
        </T>
      </View>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}>
        <Bubble icon={onPhone ? 'check' : 'trend'} tint={onPhone ? colors.correctBg : colors.amber} ink={onPhone ? colors.correct : colors.amberInk} size={32} />
        <View style={{ flex: 1, gap: 2 }}>
          <T size={14} weight="semibold">
            {youtube
              ? 'Plays from YouTube: needs data'
              : onPhone
                ? 'On this phone: plays without data'
                : video.sizeBytes
                  ? `Needs data: about ${megabytes(video.sizeBytes)}`
                  : 'Needs data to play'}
          </T>
          {onPhone ? null : (
            <T size={12} lh={17} color={colors.muted}>
              {hasNotes ? 'Low on data? The notes for this topic work offline.' : 'Watch on Wi-Fi if you can.'}
            </T>
          )}
        </View>
      </Card>

      {chapters.length > 1 ? (
        <View style={styles.chapters}>
          <T size={16} weight="bold" style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 }}>
            In this lesson
          </T>
          {chapters.map((c, i) => {
            const on = i === current;
            return (
              <Pressable
                key={c.atSec}
                accessibilityRole="button"
                accessibilityLabel={`${c.name}, starts at ${clock(c.atSec)}${on ? ', you are here' : ''}`}
                onPress={() => {
                  player.currentTime = c.atSec;
                  player.play();
                  setNow(c.atSec);
                }}
                style={({ pressed }) => [styles.chapter, on && { backgroundColor: colors.limeWash }, pressed && { opacity: 0.8 }]}
              >
                <T size={13} weight="semibold" color={colors.link} style={{ width: 40, fontVariant: ['tabular-nums'] }}>
                  {clock(c.atSec)}
                </T>
                <T size={14} weight={on ? 'semibold' : 'medium'} style={{ flex: 1 }}>
                  {c.name}
                </T>
                {on ? (
                  <T size={12} weight="semibold" color={colors.correctText}>
                    Here now
                  </T>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  // 16:9, like the lesson videos.
  frame: {
    aspectRatio: 16 / 9,
    overflow: 'hidden',
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.row,
  },
  player: { width: '100%', height: '100%' },
  youtube: { marginHorizontal: -20, aspectRatio: 16 / 9, minHeight: 200, backgroundColor: '#000000' },
  chapters: {
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.row,
  },
  chapter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
}));
