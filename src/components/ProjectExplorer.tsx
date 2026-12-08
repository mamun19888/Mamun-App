import React, { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, FolderTree, Layers, Palette } from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  AndroidProjectFile,
  KOTHON_COLOR_TOKENS,
} from '../data/androidFiles';

type ExplorerSection = 'source' | 'architecture';

interface ProjectExplorerProps {
  selectedSection: ExplorerSection;
  onSectionChange: (section: ExplorerSection) => void;
}

const LAUNCHER_ICON_URL = '/src/assets/images/kothon_launcher_icon_1796664947159.jpg';
const OFFICIAL_LOGO_URL = '/assets/aistudio/file_000000009ad882078653ffdba886ac93_4f41ce67.png';

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  selectedSection,
  onSectionChange,
}) => {
  const [selectedFileId, setSelectedFileId] = useState<string>('pjsip-engine');
  const [copied, setCopied] = useState(false);

  const selectedFile: AndroidProjectFile = useMemo(
    () =>
      ANDROID_PROJECT_FILES.find((f) => f.id === selectedFileId) ??
      ANDROID_PROJECT_FILES[0],
    [selectedFileId]
  );

  const groups = useMemo(() => {
    const order: AndroidProjectFile['group'][] = [
      'SIP Engine & Audio',
      'Data, Room & Security',
      'UI, Theme & Navigation',
      'Gradle, Manifest & Docs',
    ];
    return order.map((group) => ({
      group,
      files: ANDROID_PROJECT_FILES.filter((f) => f.group === group),
    }));
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const lines = selectedFile.content.split('\n');

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onSectionChange('source')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedSection === 'source'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <FolderTree className="h-3.5 w-3.5" />
            <span>Kotlin & Gradle Source</span>
          </button>
          <button
            type="button"
            onClick={() => onSectionChange('architecture')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedSection === 'architecture'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Branding, Icons & Architecture</span>
          </button>
        </div>

        <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
          com.kothon.sip · {ANDROID_PROJECT_FILES.length} files
        </span>
      </div>

      {selectedSection === 'source' ? (
        <div className="grid flex-1 grid-cols-1 lg:grid-cols-[270px_1fr]">
          <aside className="max-h-[340px] overflow-y-auto border-b border-slate-200 p-3 lg:max-h-[690px] lg:border-r lg:border-b-0 dark:border-slate-800">
            <div className="space-y-4">
              {groups.map(({ group, files }) => (
                <div key={group} className="space-y-1">
                  <p className="px-2 text-[11px] font-semibold tracking-tight text-slate-500 dark:text-slate-400">
                    {group}
                  </p>
                  {files.map((file) => {
                    const active = file.id === selectedFile.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setSelectedFileId(file.id)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                        <span className="truncate">{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </aside>

          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <div className="min-w-0">
                <p className="font-mono-code truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {selectedFile.path}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {selectedFile.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Source</span>
                  </>
                )}
              </button>
            </div>

            <div className="max-h-[610px] flex-1 overflow-auto bg-[#081426] p-4 text-slate-100">
              <table className="w-full border-collapse">
                <tbody>
                  {lines.map((line, idx) => (
                    <tr key={idx} className="leading-5">
                      <td className="font-mono-code w-10 pr-4 text-right text-[11px] text-slate-500 select-none">
                        {idx + 1}
                      </td>
                      <td className="font-mono-code text-xs whitespace-pre text-slate-100">
                        {line || ' '}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8 p-6">
          {/* Brand Icons Comparison */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Official Logo & Clean 3D Launcher Icon
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <img
                  src={LAUNCHER_ICON_URL}
                  alt="KOTHON clean 3D launcher icon"
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-2xl object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">Clean 3D Home Screen Icon</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Text-free 3D sculptural K + handset + sound-wave mark prepared for Android adaptive launchers.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <img
                  src={OFFICIAL_LOGO_URL}
                  alt="KOTHON official brand logo"
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-2xl object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">Official Brand Wordmark</p>
                  <p className="font-bengali mt-1 text-xs text-sky-500">
                    কথা হোক সীমাহীন। · CONNECT BEYOND LIMITS.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Brand Colors */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-sky-500" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                KOTHON Brand Color Tokens
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {KOTHON_COLOR_TOKENS.map((token) => (
                <div
                  key={token.name}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                >
                  <span
                    className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
                    style={{ backgroundColor: token.hex }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-xs font-semibold">{token.name}</span>
                      <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                        {token.hex}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {token.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
