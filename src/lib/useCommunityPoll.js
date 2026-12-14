import { useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';

let channelNumber = 0;

async function ensureSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session) {
    const login = await supabase.auth.signInAnonymously();
    if (login.error || !login.data.session) throw new Error('Sign-in failed');
  }
}

export function useCommunityPoll(options) {
  const [results, setResults] = useState(null);
  const [connected, setConnected] = useState(false);
  const [connection, setConnection] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const writing = useRef(false);
  const refresh = useRef(null);

  useEffect(() => {
    if (!supabase) return;
    let disposed = false;
    let reading;
    let pending = false;
    let authTimer;
    let reconnectTimer;

    // Coalesce bursts into one follow-up read without overlapping requests.
    function read() {
      if (disposed) return;
      if (reading) {
        pending = true;
      } else {
        reading = load();
      }
      return reading;
    }

    async function load() {
      try {
        pending = false;
        const { data, error } = await supabase.rpc('poll_results');
        if (disposed) return;
        if (error || data?.length !== options.length || !options.every(option =>
          data.some(row => row.id === option.id && Number.isSafeInteger(row.vote_count) &&
            row.vote_count >= 0 && typeof row.selected === 'boolean')
        )) throw new Error('Invalid poll results');
        setResults(data);
      } catch {
        if (!disposed) setResults(false);
      } finally {
        reading = null;
        if (pending && !disposed) read();
      }
    }

    refresh.current = async () => {
      if (reading) await reading;
      if (!disposed) await (reading || read());
    };
    const reconnect = () => setConnection(value => value + 1);
    const channel = supabase.channel('community-poll-' + ++channelNumber)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'poll_options' }, read)
      .subscribe(status => {
        if (disposed) return;
        const live = status === 'SUBSCRIBED';
        setConnected(live);
        // The SDK rejoins on transport errors. Reconcile any events missed in the gap.
        if (live) read();
        if (status === 'CLOSED') reconnectTimer = setTimeout(reconnect, 5000);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (event === 'INITIAL_SESSION') return;
      clearTimeout(authTimer);
      authTimer = setTimeout(read, 0);
    });
    const offline = () => {
      setConnected(false);
      setResults(false);
    };
    window.addEventListener('offline', offline);
    window.addEventListener('online', reconnect);
    window.addEventListener('focus', read);
    const interval = setInterval(() => {
      if (!document.hidden) read();
    }, 60000);
    read();
    return () => {
      disposed = true;
      clearTimeout(authTimer);
      clearTimeout(reconnectTimer);
      clearInterval(interval);
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', reconnect);
      window.removeEventListener('focus', read);
      subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [options, connection]);

  const myVote = results && results.find(row => row.selected)?.id;
  async function changeVote(id) {
    if (!results || writing.current || (id ? myVote : !myVote)) return;
    writing.current = true;
    setBusy(true);
    setError('');
    try {
      if (id) await ensureSession();
      const { error } = id
        ? await supabase.rpc('cast_poll_vote', { p_option: id })
        : await supabase.rpc('undo_poll_vote');
      if (error) throw error;
    } catch {
      setError('Couldn’t confirm your change. Check your selection before trying again.');
    } finally {
      await refresh.current();
      writing.current = false;
      setBusy(false);
    }
  }

  function retry() {
    setResults(null);
    refresh.current();
  }

  return { results, connected, busy, error, myVote, changeVote, retry, configured: !!supabase };
}
