'use client';

import { useEffect, useMemo, useState } from 'react';
import { presets } from '../data/presets';
import { buildDelivery } from '../lib/generation';
import { DeliveryPackage, ProjectConfig, ScenePlan, VoiceCue } from '../lib/types';
import { RadioGroup } from '@headlessui/react';
import { ArrowPathIcon, PlayIcon, PlusIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { z } from 'zod';

const runtimeSchema = z
  .number()
  .min(1, 'Runtime must be at least 1 minute')
  .max(22, 'Runtime should stay under 22 minutes for YouTube efficiency');

const tones: ProjectConfig['tone'][] = ['playful', 'adventurous', 'educational', 'mystery', 'epic'];
const audiences: ProjectConfig['audience'][] = ['kids', 'teens', 'family', 'adult-animation'];
const platforms: ProjectConfig['platform'][] = ['shorts', 'full-episode', 'series-pilot'];

const toneDescriptions: Record<ProjectConfig['tone'], string> = {
  playful: 'Candy pop palettes, quick punchlines, high bounce timing.',
  adventurous: 'Bolder silhouettes, kinetic camera moves, urgent scoring.',
  educational: 'Concept-forward framing with playful callouts and explainers.',
  mystery: 'Moody lighting, stylized shadows, layered ambience.',
  epic: 'Cinematic wides, heroic poses, orchestral stings.'
};

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg shadow-brand-900/40 backdrop-blur">
      <p className="text-xs uppercase tracking-wide text-white/60">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function SceneCard({ scene }: { scene: ScenePlan }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brand-200/80">{scene.cameraStyle}</p>
          <h3 className="text-lg font-semibold text-white">{scene.title}</h3>
        </div>
        <span className="rounded-full bg-brand-500/20 px-3 py-1 text-xs text-brand-200">
          {scene.durationSeconds}s
        </span>
      </div>
      <div>
        <p className="text-sm text-brand-100/90">{scene.summary}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-800/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Location</p>
          <p className="text-sm text-white/90">{scene.location}</p>
        </div>
        <div className="rounded-xl bg-slate-800/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Motion</p>
          <p className="text-sm text-white/90">{scene.motionNotes}</p>
        </div>
      </div>
      <div className="rounded-xl bg-slate-800/70 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Dialogue Beats</p>
        <ul className="mt-2 space-y-1 text-sm text-white/80">
          {scene.dialogue.map((line, idx) => (
            <li key={idx} className="flex gap-2">
              <span className="text-brand-200">•</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function VoiceCard({ cue, index }: { cue: VoiceCue; index: number }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
      <span className="mt-1 text-2xl font-semibold text-brand-200/80">{String(index + 1).padStart(2, '0')}</span>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-semibold text-white">{cue.actor}</p>
          <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs uppercase tracking-widest text-brand-200">
            {cue.pacing}
          </span>
          <span className="rounded-full bg-slate-900/70 px-3 py-1 text-xs text-white/70">{cue.effect}</span>
        </div>
        <p className="text-sm text-white/80">{cue.script}</p>
      </div>
    </div>
  );
}

function MotionClipRow({
  layer,
  clips,
  totalDuration
}: {
  layer: string;
  clips: { start: number; end: number; action: string }[];
  totalDuration: number;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase tracking-widest text-white/50">{layer}</p>
      <div className="relative h-16 overflow-hidden rounded-xl bg-slate-900/70">
        {clips.map((clip, idx) => {
          const width = ((clip.end - clip.start) / totalDuration) * 100;
          const left = (clip.start / totalDuration) * 100;
          return (
            <div
              key={idx}
              className="absolute top-1 bottom-1 rounded-lg border border-brand-300/40 bg-brand-500/30 px-3 py-2 text-xs text-white/90"
              style={{ width: `${width}%`, left: `${left}%` }}
            >
              <p>{clip.action}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CharacterEditor({
  config,
  onChange
}: {
  config: ProjectConfig;
  onChange: (characters: ProjectConfig['characters']) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/60">Cast Ensemble</p>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...config.characters,
              {
                name: 'New Character',
                role: 'sidekick',
                personality: 'describe their vibe',
                visualTraits: 'outline key visual ingredients'
              }
            ])
          }
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
        >
          <PlusIcon className="h-4 w-4" /> Add Character
        </button>
      </div>
      <div className="grid gap-4">
        {config.characters.map((character, index) => (
          <div key={`${character.name}-${index}`} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Name</label>
                <input
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                  value={character.name}
                  onChange={(event) => {
                    const updated = [...config.characters];
                    updated[index] = { ...character, name: event.target.value };
                    onChange(updated);
                  }}
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Role</label>
                <select
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                  value={character.role}
                  onChange={(event) => {
                    const updated = [...config.characters];
                    updated[index] = {
                      ...character,
                      role: event.target.value as ProjectConfig['characters'][number]['role']
                    };
                    onChange(updated);
                  }}
                >
                  <option value="hero">Hero</option>
                  <option value="sidekick">Sidekick</option>
                  <option value="villain">Villain</option>
                  <option value="mentor">Mentor</option>
                  <option value="narrator">Narrator</option>
                </select>
              </div>
            </div>
            <div className="mt-3">
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Personality Notes</label>
              <textarea
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                rows={2}
                value={character.personality}
                onChange={(event) => {
                  const updated = [...config.characters];
                  updated[index] = { ...character, personality: event.target.value };
                  onChange(updated);
                }}
              />
            </div>
            <div className="mt-3">
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Visual Traits</label>
              <textarea
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                rows={2}
                value={character.visualTraits}
                onChange={(event) => {
                  const updated = [...config.characters];
                  updated[index] = { ...character, visualTraits: event.target.value };
                  onChange(updated);
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const [config, setConfig] = useState<ProjectConfig>(presets[0]);
  const [delivery, setDelivery] = useState<DeliveryPackage>(buildDelivery(presets[0]));
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [showMotion, setShowMotion] = useState(true);
  const totalRuntimeSeconds = useMemo(
    () => Math.max(1, config.runtimeMinutes * 60),
    [config.runtimeMinutes]
  );

  useEffect(() => {
    setDelivery(buildDelivery(config));
  }, [config]);

  const handles = {
    updateField: <Key extends keyof ProjectConfig>(key: Key, value: ProjectConfig[Key]) => {
      setConfig((prev) => ({ ...prev, [key]: value }));
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 pb-24 pt-16">
      <header className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand-200/70">Agentic Animation Studio</p>
            <h1 className="mt-2 text-4xl font-bold text-white sm:text-5xl">CartoonCrafter Control Room</h1>
          </div>
          <button
            type="button"
            onClick={() => setConfig(presets[Math.floor(Math.random() * presets.length)])}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-brand-500/20 px-4 py-2 text-sm font-semibold text-brand-100 backdrop-blur hover:bg-brand-500/30"
          >
            <ArrowPathIcon className="h-4 w-4" /> Surprise Me
          </button>
        </div>
        <p className="max-w-2xl text-base text-white/70">
          Craft a YouTube-ready AI cartoon episode with structured scenes, voice casting blueprints, and motion design cues. Adjust the project DNA and instantly preview storybeats, audio direction, and animation timelines optimized for publishing.
        </p>
      </header>

      <section className="space-y-6">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">Signature Presets</p>
        <div className="grid gap-6 md:grid-cols-3">
          {presets.map((preset) => {
            const isActive = preset.title === config.title;
            return (
              <motion.button
                key={preset.title}
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setConfig(preset)}
                className={`flex flex-col gap-3 rounded-3xl border p-5 text-left transition ${
                  isActive
                    ? 'border-brand-300/60 bg-brand-500/10 shadow-lg shadow-brand-900/40'
                    : 'border-white/5 bg-white/5 hover:border-brand-300/30 hover:bg-brand-500/5'
                }`}
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/50">{preset.platform}</p>
                  <h3 className="text-xl font-semibold text-white">{preset.title}</h3>
                </div>
                <p className="text-sm text-brand-100/90">{preset.logline}</p>
                <p className="text-xs uppercase tracking-widest text-brand-200/80">{preset.animationStyle}</p>
              </motion.button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-white">Project DNA</h2>
          <div className="grid gap-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Title</label>
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                value={config.title}
                onChange={(event) => handles.updateField('title', event.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Logline</label>
              <textarea
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                rows={3}
                value={config.logline}
                onChange={(event) => handles.updateField('logline', event.target.value)}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Tone</label>
                <RadioGroup
                  value={config.tone}
                  onChange={(value: ProjectConfig['tone']) => handles.updateField('tone', value)}
                  className="mt-2 grid gap-3"
                >
                  {tones.map((tone) => (
                    <RadioGroup.Option key={tone} value={tone}>
                      {({ checked }) => (
                        <div
                          className={`rounded-2xl border px-4 py-3 text-sm transition ${
                            checked
                              ? 'border-brand-300/60 bg-brand-500/10 text-brand-100'
                              : 'border-white/10 bg-slate-950/80 text-white/70 hover:border-brand-300/30'
                          }`}
                        >
                          <p className="font-semibold capitalize">{tone}</p>
                          <p className="text-xs text-white/50">{toneDescriptions[tone]}</p>
                        </div>
                      )}
                    </RadioGroup.Option>
                  ))}
                </RadioGroup>
              </div>
              <div className="grid gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Audience</label>
                  <select
                    className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                    value={config.audience}
                    onChange={(event) => handles.updateField('audience', event.target.value as ProjectConfig['audience'])}
                  >
                    {audiences.map((audience) => (
                      <option key={audience} value={audience}>
                        {audience}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Platform</label>
                  <select
                    className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                    value={config.platform}
                    onChange={(event) => handles.updateField('platform', event.target.value as ProjectConfig['platform'])}
                  >
                    {platforms.map((platform) => (
                      <option key={platform} value={platform}>
                        {platform}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Runtime (minutes)</label>
                  <input
                    type="number"
                    min={1}
                    max={22}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm text-white focus:outline-none ${
                      runtimeError ? 'border-red-500/70 bg-red-500/10' : 'border-white/10 bg-slate-950/80 focus:border-brand-400'
                    }`}
                    value={config.runtimeMinutes}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      const validation = runtimeSchema.safeParse(value);
                      setRuntimeError(validation.success ? null : validation.error.issues[0]?.message ?? null);
                      if (validation.success) {
                        handles.updateField('runtimeMinutes', value);
                      }
                    }}
                  />
                  {runtimeError && <p className="mt-1 text-xs text-red-300">{runtimeError}</p>}
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Art Direction DNA</label>
                <textarea
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                  rows={3}
                  value={config.artDirection}
                  onChange={(event) => handles.updateField('artDirection', event.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Animation Style</label>
                <textarea
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                  rows={3}
                  value={config.animationStyle}
                  onChange={(event) => handles.updateField('animationStyle', event.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Music & Sound Design</label>
              <input
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                value={config.musicMood}
                onChange={(event) => handles.updateField('musicMood', event.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">Educational Hook (optional)</label>
              <textarea
                className="mt-1 w-full rounded-xl border border-dashed border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                rows={2}
                placeholder="Define the knowledge take-away or lesson arc here"
                value={config.educationalGoal ?? ''}
                onChange={(event) => handles.updateField('educationalGoal', event.target.value)}
              />
            </div>
          </div>
          <CharacterEditor config={config} onChange={(characters) => handles.updateField('characters', characters)} />
        </div>
        <div className="space-y-4 rounded-3xl border border-brand-300/30 bg-brand-950/40 p-6">
          <h2 className="text-lg font-semibold text-white">Launch Pad Metrics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Scenes" value={String(delivery.storyboard.length)} />
            <StatCard label="Voice Cues" value={String(delivery.voices.length)} />
            <StatCard label="Motion Clips" value={String(delivery.motion.length)} />
            <StatCard label="Runtime" value={`${config.runtimeMinutes} min`} />
          </div>
          <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-brand-200/80">Publishing Recipe</p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>• Export 4K 24fps master with safe-frame overlays for YouTube end cards.</li>
              <li>• Schedule shorts remix focusing on hook & punchline beats.</li>
              <li>• Capture clean dialogue stems for AI localization workflow.</li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setShowMotion((prev) => !prev)}
            className="w-full rounded-full border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-brand-50 hover:bg-white/20"
          >
            {showMotion ? 'Hide Motion Layer Plan' : 'Reveal Motion Layer Plan'}
          </button>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">Story Structure</p>
            <h2 className="text-2xl font-semibold text-white">Storyboard Beat Grid</h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-white/70">
            <PlayIcon className="h-4 w-4 text-brand-200" />
            Projected timeline: {config.runtimeMinutes} minutes
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {delivery.storyboard.map((scene) => (
            <SceneCard key={scene.id} scene={scene} />
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">Voice Booth Blueprint</p>
            <h2 className="text-2xl font-semibold text-white">Cast Direction & Scripts</h2>
          </div>
          <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-white/60">
            Export narration + dialogue stems for AI voice cloning tools
          </span>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {delivery.voices.map((cue, index) => (
            <VoiceCard key={`${cue.sceneId}-${cue.actor}-${index}`} cue={cue} index={index} />
          ))}
        </div>
      </section>

      {showMotion && (
        <section className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/60">Animation Bed</p>
              <h2 className="text-2xl font-semibold text-white">Motion Timeline Breakdown</h2>
            </div>
            <span className="rounded-full border border-brand-300/30 bg-brand-500/10 px-3 py-1 text-xs text-brand-100">
              Total timeline: {Math.round(totalRuntimeSeconds)} seconds
            </span>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {config.characters.map((character) => {
              const clips = delivery.motion.filter((clip) => clip.layer === 'character' && clip.action.toLowerCase().includes('character entrance')); // focus on key actions
              return (
                <div key={character.name} className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-white/50">{character.role}</p>
                      <h3 className="text-lg font-semibold text-white">{character.name}</h3>
                    </div>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/60">{character.visualTraits}</span>
                  </div>
                  <p className="text-sm text-white/70">{character.personality}</p>
                  <MotionClipRow
                    layer={`${character.name} focus`}
                    clips={clips.map((clip) => ({
                      start: clip.start,
                      end: clip.end,
                      action: clip.action
                    }))}
                    totalDuration={totalRuntimeSeconds}
                  />
                </div>
              );
            })}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <MotionClipRow
              layer="FX Layers"
              clips={delivery.motion
                .filter((clip) => clip.layer !== 'character')
                .map((clip) => ({ start: clip.start, end: clip.end, action: clip.action }))}
              totalDuration={totalRuntimeSeconds}
            />
          </div>
        </section>
      )}

      <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">Deliverable Package</p>
            <h2 className="text-2xl font-semibold text-white">Production Handoff Checklist</h2>
          </div>
          <button
            type="button"
            className="rounded-full border border-white/10 bg-brand-500/20 px-4 py-2 text-sm font-semibold text-brand-50 hover:bg-brand-500/30"
            onClick={() => {
              const blob = new Blob([JSON.stringify(delivery, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `${config.title.toLowerCase().replace(/\s+/g, '-')}-handoff.json`;
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export JSON Blueprint
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-white/50">Storyboard PDF</p>
            <p className="mt-2 text-sm text-white/80">
              Drop scenes into a template with beat descriptions, art direction notes, and dialogue cues per panel.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-white/50">Voice Session Pack</p>
            <p className="mt-2 text-sm text-white/80">
              Includes scene-by-scene scripts, pacing direction, and vocal effect callouts for AI voice synthesis or live actors.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-white/50">Motion Builders</p>
            <p className="mt-2 text-sm text-white/80">
              Timeline blueprint for After Effects or Runway workflows with easing, layer separation, and end-slate cues.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
