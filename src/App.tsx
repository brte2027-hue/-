/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { DiaryScreen } from './components/DiaryScreen';
import { GuestLoginScreen } from './components/GuestLoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { NamunaScreen } from './components/NamunaScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PedhinamuFormScreen } from './components/PedhinamuFormScreen';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { RegisterScreen } from './components/RegisterScreen';
import { AppScreen, GuestUser, NamunaDocId, NamunaFolderKey, PedhinamuFormData } from './types';
import { createEmptyPedhinamu } from './utils/gujarati';
import { PdfReadyResult } from './utils/pdfExport';

const GUEST_STORAGE_KEY = 'saral_guest_user';
const DRAFT_STORAGE_KEY = 'saral_pedhinamu_draft_v2';
const RECORDS_STORAGE_KEY = 'saral_pedhinamu_records_v2';

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [guestUser, setGuestUser] = useState<GuestUser | null>(() =>
    readJson<GuestUser>(GUEST_STORAGE_KEY)
  );
  const [screen, setScreen] = useState<AppScreen>(() => {
    const saved = readJson<GuestUser>(GUEST_STORAGE_KEY);
    return saved?.verified ? 'home' : 'login';
  });

  const [namunaFolder, setNamunaFolder] = useState<NamunaFolderKey | null>(null);
  const [namunaDocId, setNamunaDocId] = useState<NamunaDocId | null>(null);
  const namunaBackRef = useRef<(() => boolean) | null>(null);
  const [pdfModalResult, setPdfModalResult] = useState<PdfReadyResult | null>(null);

  const [savedRecords, setSavedRecords] = useState<PedhinamuFormData[]>(() => {
    return readJson<PedhinamuFormData[]>(RECORDS_STORAGE_KEY) ?? [];
  });

  const [draft, setDraft] = useState<PedhinamuFormData | null>(() =>
    readJson<PedhinamuFormData>(DRAFT_STORAGE_KEY)
  );

  const [activeForm, setActiveForm] = useState<PedhinamuFormData>(() => {
    const savedDraft = readJson<PedhinamuFormData>(DRAFT_STORAGE_KEY);
    if (savedDraft && savedDraft.app) return savedDraft;
    return createEmptyPedhinamu(readJson<GuestUser>(GUEST_STORAGE_KEY));
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [screen]);

  useEffect(() => {
    const win = window as unknown as { appBack?: () => boolean };
    win.appBack = () => {
      if (pdfModalResult) {
        setPdfModalResult(null);
        return true;
      }
      if (screen === 'namuna') {
        document.body.classList.remove('preg', 'pdocs', 'pnm', 'pm-land', 'pm-port');
        document.getElementById('regpage')?.remove();
        if (namunaBackRef.current) {
          return namunaBackRef.current();
        }
        setScreen('home');
        return true;
      }
      if (screen === 'register' || screen === 'pedhinamu' || screen === 'diary') {
        document.body.classList.remove('preg', 'pdocs', 'pnm', 'pm-land', 'pm-port');
        document.getElementById('regpage')?.remove();
        setScreen('home');
        return true;
      }
      return false;
    };
    return () => {
      delete win.appBack;
    };
  }, [screen, pdfModalResult]);

  const handleLoginSuccess = (user: GuestUser) => {
    setGuestUser(user);
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore storage quota issues
    }
    setActiveForm((prev) => {
      if (!prev.app?.name && !prev.village) {
        return {
          ...prev,
          seja: user.sejo,
          taluka: user.taluka,
          dist: user.dist,
          app: { ...prev.app, taluka: user.taluka, dist: user.dist },
          p1: { ...prev.p1, taluka: user.taluka, dist: user.dist },
          p2: { ...prev.p2, taluka: user.taluka, dist: user.dist },
        };
      }
      return prev;
    });
    setScreen('home');
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // ignore storage issues
    }
    setGuestUser(null);
    setScreen('login');
  };

  const handleOpenPedhinamu = (resumeDraft = false) => {
    if (resumeDraft && draft && draft.app) {
      setActiveForm(draft);
    } else {
      const fresh = createEmptyPedhinamu(guestUser);
      setActiveForm(fresh);
      setDraft(fresh);
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // ignore
      }
    }
    setScreen('pedhinamu');
  };

  const handleOpenNamunaFolder = (folder: NamunaFolderKey) => {
    setNamunaFolder(folder);
    setNamunaDocId(null);
    setScreen('namuna');
  };

  const handleOpenNamunaDoc = (docId: NamunaDocId) => {
    setNamunaFolder(null);
    setNamunaDocId(docId);
    setScreen('namuna');
  };

  const handleFormChange = (updated: PedhinamuFormData) => {
    setActiveForm(updated);
    setDraft(updated);
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSaveRecord = (completed: PedhinamuFormData) => {
    setSavedRecords((prev) => {
      const next = [completed, ...prev.filter((r) => r.id !== completed.id)].slice(0, 15);
      try {
        localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleViewSavedRecord = (record: PedhinamuFormData) => {
    setActiveForm(record);
    setScreen('pedhinamu');
  };

  const handleDeleteSavedRecord = (id: string) => {
    setSavedRecords((prev) => {
      const next = prev.filter((r) => r.id !== id);
      try {
        localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <>
      {screen === 'login' || !guestUser ? (
        <GuestLoginScreen
          initialUser={guestUser}
          isEditing={Boolean(guestUser?.verified)}
          onCancelEdit={() => setScreen('home')}
          onLoginSuccess={handleLoginSuccess}
        />
      ) : screen === 'pedhinamu' ? (
        <PedhinamuFormScreen
          formData={activeForm}
          onChange={handleFormChange}
          onBackHome={() => setScreen('home')}
          onSaveRecord={handleSaveRecord}
          onPdfReady={setPdfModalResult}
        />
      ) : screen === 'register' ? (
        <RegisterScreen
          user={guestUser}
          onBackHome={() => setScreen('home')}
          onPdfReady={setPdfModalResult}
        />
      ) : screen === 'namuna' ? (
        <NamunaScreen
          user={guestUser}
          initialFolder={namunaFolder}
          initialDocId={namunaDocId}
          backHandlerRef={namunaBackRef}
          onBackHome={() => setScreen('home')}
          onPdfReady={setPdfModalResult}
        />
      ) : screen === 'diary' ? (
        <DiaryScreen
          user={guestUser}
          onBackHome={() => setScreen('home')}
          onPdfReady={setPdfModalResult}
        />
      ) : (
        <HomeScreen
          user={guestUser}
          savedRecords={savedRecords}
          hasDraft={Boolean(draft && draft.app && (draft.app.name || draft.village))}
          onEditProfile={() => setScreen('login')}
          onLogout={handleLogout}
          onOpenPedhinamu={handleOpenPedhinamu}
          onOpenRegister={() => setScreen('register')}
          onOpenNamunaFolder={handleOpenNamunaFolder}
          onOpenNamunaDoc={handleOpenNamunaDoc}
          onOpenDiary={() => setScreen('diary')}
          onViewSavedCertificate={handleViewSavedRecord}
          onDeleteSavedRecord={handleDeleteSavedRecord}
        />
      )}
      <PdfPreviewModal result={pdfModalResult} onClose={() => setPdfModalResult(null)} />
      <OfflineIndicator />
    </>
  );
}
