import { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { Button, Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { useTranslation, Trans } from 'react-i18next';
import './App.css'
import { PieChart } from '@mui/x-charts/PieChart';
import { color, Box } from '@mui/system';
import useMediaQuery from '@mui/material/useMediaQuery';

import { IoIosInformationCircleOutline, IoMdGrid } from "react-icons/io";
import { IoWarning } from "react-icons/io5";
import { FaArrowRight, FaChartPie, FaSteam, FaReddit, FaGithub } from "react-icons/fa";
import { CiCircleQuestion } from "react-icons/ci";
import { MdOutlineSignalCellularAlt, MdError } from "react-icons/md";
import { SiBuymeacoffee } from "react-icons/si";

import CustomInput from './../component/CustomInput'
import CustomSwitch from './../component/Toggle';
import ModeSwitcher from './../component/ModeSwitcher'
import LanguageSelect from './../component/LanguageSelect'

import './i18n'
import heroesList from '../data/heroes.json'

const patch = '7.42+'

const languages = [
  'en', 'ua', 'pt', 'es'
];

export default function CustomizedInputsStyled() {
  const [userInput, setUserInput] = useState('');
  const [steam32, setSteam32] = useState('');
  const [rankedTurbo, setRankedTurbo] = useState(false);
  const [turboEnabled, setTurboEnabled] = useState(false);
  const [rankedData, setRankedData] = useState(null);
  const [turboData, setTurboData] = useState(null);
  const [top, setTop] = useState('translate-y-80')
  const inputRef = useRef(null);
  const graphRef = useRef(null);
  const heroStatsRef = useRef(null);
  const [height, setHeight] = useState(0);
  const [graphHeight, setGraphHeight] = useState(0);
  const [graphWidth, setGraphWidth] = useState(0);
  const [heroStatsWidth, setHeroStatsWidth] = useState(0);
  const [switcherMode, setSwitcherMode] = useState(0);
  const [switcherModeDelayed, setSwitcherModeDelayed] = useState(0);
  const [warningMessage, setWarningMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isHIWOpen, setIsHIWOpen] = useState(false)
  const {t, i18n} = useTranslation()
  const [selectedLanguage, setSelectedLanguage] = useState('en')

  const isMobile = useMediaQuery('(max-width:640px)');
  const isTablet = useMediaQuery('(min-width:641px) and (max-width:1280px)');

  const [playTableAnimation, setPlayTableAnimation] = useState('-translate-x-8 opacity-0') 
  const [playButtonsAnimation, setPlayButtonsAnimation] = useState('-translate-y-8 opacity-0 pointer-events-none')

  const trackEvent = (eventName, parameters = {}) => {
    window.gtag?.('event', eventName, parameters);
  };

  useEffect(() => {
    const timeout = setTimeout(() => setSwitcherModeDelayed(switcherMode), 300);
    return () => clearTimeout(timeout);
  }, [switcherMode]);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const graph = graphRef.current;
    const heroStats = heroStatsRef.current;

    if (!input) return;
    if (!graph) return;
    if (!heroStats) return;

    const inputStyles = getComputedStyle(input)
    setHeight(
      input.getBoundingClientRect().height +
      parseFloat(inputStyles.marginTop) +
      parseFloat(inputStyles.marginBottom))

    const graphStyles = getComputedStyle(graph)
    setGraphHeight(
      graph.getBoundingClientRect().height +
      parseFloat(graphStyles.marginTop) +
      parseFloat(graphStyles.marginBottom))

    const graphObserver = new ResizeObserver(entries => {
      const entry = entries[0];
      setGraphWidth(entry.contentRect.width);
      setGraphHeight(entry.contentRect.height);
    });

    const heroStatsObserver = new ResizeObserver(entries => {
      const entry = entries[0];
      setHeroStatsWidth(entry.contentRect.width);
    });

    graphObserver.observe(graphRef.current);
    heroStatsObserver.observe(heroStatsRef.current);

    return () => {
      graphObserver.disconnect()
      heroStatsObserver.disconnect()
    };
  }, [rankedData, turboData, rankedTurbo])

  const STEAM_OFFSET = 76561197960265728n;

  const resolveSteam32 = async (userInput) => {
    const input = userInput.trim();

    if (/^\d+$/.test(input)) {
      const id = BigInt(input);

      if (input.length === 17) {
        return (id - STEAM_OFFSET).toString();
      }

      return input;
    }

    const dotabuffMatch = input.match(/dotabuff\.com\/players\/(\d+)/i);
    if (dotabuffMatch) {
      return dotabuffMatch[1];
    }

    const opendotaMatch = input.match(/opendota\.com\/players\/(\d+)/i);
    if (opendotaMatch) {
      return opendotaMatch[1];
    }

    const steam64Match = input.match(/steamcommunity\.com\/profiles\/(\d+)/i);
    if (steam64Match) {
      return (BigInt(steam64Match[1]) - STEAM_OFFSET).toString();
    }

    const vanityMatch = input.match(/steamcommunity\.com\/id\/([^/?#]+)/i);
    if (vanityMatch) {
      const vanity = vanityMatch[1];

      const response = await fetch(
        `https://playerdb.co/api/player/steam/${encodeURIComponent(vanity)}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Steam profile not found");
      }

      const steam64 = BigInt(data.data.player.id);

      return (steam64 - STEAM_OFFSET).toString();
    }

    throw new Error("Invalid Steam / Dotabuff / Opendota link / Friend ID")
  }

  const handleSelectChange = (value) => {
    setSelectedLanguage(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();trackEvent("social_click", {platform: "buymeacoffee"})

    try {
      const resolvedSteam32 = await resolveSteam32(userInput);
      // setUserInput(steam32);
      setSteam32(resolvedSteam32)

      const [rankedResponse, turboResponse] = await Promise.all([
        fetch(
          `https://api.opendota.com/api/players/${resolvedSteam32}/heroes?patch=61&lobby_type=7`
        ),
        fetch(
          `https://api.opendota.com/api/players/${resolvedSteam32}/heroes?patch=61&game_mode=23&significant=0`
        ),
      ]);

      const [rankedDataLocal, turboDataLocal] = await Promise.all([
        rankedResponse.json(),
        turboResponse.json(),
      ]);

      if (!rankedResponse.ok) {
        throw new Error(rankedDataLocal.error || "Ranked games request error");
      }

      if (!turboResponse.ok) {
        throw new Error(turboDataLocal.error || "Turbo games request error");
      }

      setRankedData(rankedDataLocal);
      setTurboData(turboDataLocal);

      setTop("translate-y-0");

      setErrorMessage('');

      setTimeout(() => {
        setPlayTableAnimation('translate-x-0 opacity-100');
        setPlayButtonsAnimation('translate-y-0 opacity-100');
      }, 100);
    } catch (err) {
        console.log(turboData, rankedData)
        setErrorMessage(err.message)
      }
  };

  const getBanValue = (h) => {
    const matches = h.with_games + h.against_games;

    const totalMatches = !rankedTurbo ? totalRankedMatches : totalTurboMatches

    const chanceToMeet = matches / totalMatches * 100;

    const winWith = h.with_games
      ? h.with_win / h.with_games
      : 0;

    const winAgainst = h.against_games
      ? h.against_win / h.against_games
      : 0;

    const chanceToWin =
      (
        h.with_games * winWith +
        h.against_games * winAgainst
      ) / matches;

    const harm = Math.max(0, 0.5 - chanceToWin);

    return {
      id: h.hero_id,
      name: heroesList[h.hero_id].name,
      img: heroesList[h.hero_id].img,
      banValue: +(chanceToMeet * harm * 2).toFixed(2),
      with_games: h.with_games,
      against_games: h.against_games,
      with_win: winWith,
      against_win: winAgainst
    };
  };

  function totalMatches(data) {
    return data ? data.reduce((sum, hero) => sum + hero.games, 0) : 1;
  }

  function heroes(data) {
    return data ? data.map(getBanValue).filter(hero => hero.banValue > 0).sort((a, b) => b.banValue - a.banValue) : [];
  }

  function topBanValue(heroesData) {
    return Math.max(...heroesData.map(h => h.banValue), 1);
  }

  const totalRankedMatches = totalMatches(rankedData)
  const totalTurboMatches = totalMatches(turboData)

  const rankedHeroes = heroes(rankedData)
  const turboHeroes = heroes(turboData)

  const topBanValueHeroRanked = rankedHeroes.reduce(
    (maxHero, hero) => hero.banValue > maxHero.banValue ? hero : maxHero,
    rankedHeroes[0]
  );
  const topBanValueHeroTurbo = turboHeroes.reduce(
    (maxHero, hero) => hero.banValue > maxHero.banValue ? hero : maxHero,
    turboHeroes[0]
  );

  const currentHeroes = !rankedTurbo ? rankedHeroes : turboHeroes;
  const currentTopBanValueHero = !rankedTurbo ? topBanValueHeroRanked : topBanValueHeroTurbo;
  const noHeroesInCurrentMode = currentHeroes.length === 0;

  useEffect(() => {
    if (noHeroesInCurrentMode && (rankedData || turboData)) {
      setWarningMessage(`This player has no games in selected game mode in ${patch} patch or his profile is private`);
    } else {
      setWarningMessage('');
    }
  }, [noHeroesInCurrentMode, rankedData, turboData]);

  function createGraphLabels() {
    if (!currentTopBanValueHero) return null;

    const num = Math.ceil(currentTopBanValueHero.banValue);
    const steps = [0.2, 0.5, 1, 2, 5, 10];
    const step = steps.find(step => step >= (num / 10)) ?? steps[steps.length - 1];

    const values = Array.from(
      { length: Math.floor(num / step) + 1 },
      (_, i) => i * step
    );

    return (
      values
      .map((n) =>
        <div key={n} className='flex flex-col text-neutral-400 items-center h-full'>
          <span className={`absolute top-0 bg-neutral-900 h-full z-20 ${n % 1 ? 'text-xs pt-2' : 'text-sm pt-1'}`}>{n}</span>
          <div
            className="fixed h-full top-8 bottom-0 w-[1px] bg-neutral-200/20"
            style={{height: `${graphHeight - 32}px`}}
          />
        </div>
      )
    )
  }

  function getGraph() {
    let data = !rankedTurbo ? rankedData : turboData

    if (!data) return;
    if (noHeroesInCurrentMode) return;

    return (
      <div className='relative flex-col gap-1 transition delay-1000 duration-100 flex h-min' ref={graphRef}>
        <div className='sticky top-0 bg-neutral-900 z-10 pl-30 h-8 flex justify-between items-end'
             style={{width: `${Math.round((graphWidth - 157) / Math.ceil(currentTopBanValueHero.banValue) * Math.ceil(currentTopBanValueHero.banValue)) + 120}px`}}>
          {createGraphLabels()}
        </div>
        {data
          .map(getBanValue)
          .filter(hero => hero.banValue > 0)
          .sort((a, b) => b.banValue - a.banValue)
          .map((hero, index) => (
            <div key={hero.name} className='relative flex items-center text-end text-neutral-200'>
              <span className='w-30 pr-2 text-xs'>{hero.name}</span>
              <div
                className={`flex justify-start text-left font-bold text-xs flex items-center h-3 text-neutral-200
                ${Math.round(480 / (currentTopBanValueHero.banValue) * hero.banValue)}`}
                style={{backgroundColor: `rgba(255, ${255 - Math.round(255 / (currentTopBanValueHero.banValue) * hero.banValue)}, 0, 0.6)`,
                width: `${Math.round((graphWidth - 157) / Math.ceil(currentTopBanValueHero.banValue) * hero.banValue)}px`}}
              >
              </div>
            </div>
          ))}
      </div>
    )
  }

  function getTable() {
    let data = !rankedTurbo ? rankedData : turboData

    return (data &&
      <>
        <div className='flex flex-col text-neutral-200 h-min'>
          <div className='sticky top-0 z-10 flex w-full h-12 justify-end items-center text-center text-xs xl:text-sm font-thin divide-x divide-neutral-700 bg-neutral-900'>
            <span className='flex items-center justify-center grow-1 h-full'>Hero</span>
            <span className='flex items-center justify-center w-12 2xl:w-20 h-full'>Ban Value</span>
            <div className='grid grid-cols-[3fr_5fr_3fr_5fr] grid-rows-1 items-center h-full w-full divide-x divide-neutral-700 text-center' style={{width: `${heroStatsWidth}px`}}>
              <span className='flex items-center justify-center px-[2px] 2xl:px-2 h-full'>Games with</span>
              <span className='flex items-center justify-center px-[2px] 2xl:px-2 h-full'>Win Rate with</span>
              <span className='flex items-center justify-center px-[2px] 2xl:px-2 h-full'>Games against</span>
              <span className='flex items-center justify-center px-[2px] 2xl:px-2 h-full'>Win Rate against</span>
            </div>
          </div>
          <div className='grid grid-cols-1 gap-1 content-start text-sm lg:text-lg 2xl:text-xl min-w-85 font-normal lg:font-semibold xl:font-bold'>
          {data
            .map(getBanValue)
            .filter(hero => hero.banValue > 0)
            .sort((a, b) => b.banValue - a.banValue)
            .map((hero, index) => (
              <div
                key={hero.name}
                className={`
                  flex
                  bg-neutral-800
                  rounded-lg xl:rounded-xl 2xl:rounded-2xl
                  overflow-hidden
                  transition-all
                  ${playTableAnimation}
                  h-8 lg:h-10 xl:h-12 2xl:h-16
                `}
                style={{
                  transitionDelay: `${index * 25}ms`,
                }}
              >
                <img src={`https://cdn.cloudflare.steamstatic.com${hero.img}`} alt={hero.name} className='h-8 lg:h-10 xl:h-12 2xl:h-16' />
                <span className='flex justify-center h-full w-12 2xl:w-20 flex items-center' style={{backgroundColor: `rgba(255, ${255 - Math.round(255 / (currentTopBanValueHero.banValue) * hero.banValue)}, 0, 0.6)`}}>{hero.banValue}</span>
                <div className='grid grid-cols-[3fr_5fr_3fr_5fr] grid-rows-1 h-full grow-1 items-center justify-around divide-x divide-neutral-700' ref={heroStatsRef}>
                  <span className='flex items-center justify-center h-full grow-1 px-1'>{hero.with_games}</span>
                  <span className='flex items-center justify-center h-full grow-1 px-1'>{(hero.with_win * 100).toFixed(2)}%</span>
                  <span className='flex items-center justify-center h-full grow-1 px-1'>{hero.against_games}</span>
                  <span className='flex items-center justify-center h-full grow-1 px-1'>{(hero.against_win * 100).toFixed(2)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    )
  }

  function getPie() {
    let data = !rankedTurbo ? rankedData : turboData;

    if (!data) return;
    if (noHeroesInCurrentMode) return;

    const pieData =
      data
      .map(getBanValue)
      .filter(hero => hero.banValue > 0)
      .sort((a, b) => b.banValue - a.banValue);
    
    const top27 =
      pieData
      .slice(0, 27)

    const othersValue = pieData
      .slice(27)
      .reduce((sum, hero) => sum + hero.banValue, 0);

    const chartData =
      [...top27,
      ...(othersValue > 0
        ? [{
           id: 'others',
           label: 'Others',
           value: +othersValue.toFixed(2),
           color: 'rgba(255, 255, 0, 0.5)'
        }]
        : []),
      ].map(hero => ({
        ...hero,
        value: hero.value ?? hero.banValue,
        label: hero.label ?? hero.name,
        color:
          hero.color ?? ('rgba(255, ' + (255 - Math.round(255 / (currentTopBanValueHero.banValue) * hero.banValue)) + ', 0, 0.6')
      }));

    return (data &&
      <div className='h-min'>
        <PieChart
          series={[
            {
              data: chartData,
              highlightScope: { fade: 'global', highlight: 'item' },
              innerRadius: 40,
              paddingAngle: .5,
              startAngle: -45,
              endAngle: 315,
              faded: { innerRadius: 40, additionalRadius: -10, textColor: 'white' },
            },
          ]}
          slotProps={{
            legend: {
              direction: 'flex',
              position: {
                vertical: 'bottom',
                horizontal: 'middle',
              },
            },
          }}
          sx={{
            '& path': {
              stroke: 'var(--color-neutral-900)',
            },
            '& span.MuiChartsLegend-label': {
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 200
            },
            '& .MuiChartsSurface-root': {
              marginBottom: 2,
            },
            '& .MuiChartsLegend-root': {
              display: 'grid !important',
              gridTemplateColumns: 'repeat(3, max-content)',
              columnGap: '16px',
              rowGap: '8px',
              justifyContent: 'center',

              '@media (max-width: 1280px)': {
                gridTemplateColumns: 'repeat(2, max-content)',
              },
            },
            '& .MuiChartsLegend-mark': {
              width: 12,
              height: 12,
            },
          }}
          height={isMobile ? 240 : isTablet ? 300 : 360}
          width={isMobile ? 240 : isTablet ? 300 : 360}
        />
      </div>
    )
  }

  function dialogMenu() {
    let data = !rankedTurbo ? topBanValueHeroRanked : topBanValueHeroTurbo
    let totalMatches = !rankedTurbo ? totalRankedMatches : totalTurboMatches

    return (data &&
    <Dialog
      transition
      open={isHIWOpen}
      as="div"
      className="relative z-50 focus:outline-none"
      onClose={() => setIsHIWOpen(false)}
    >
      <div className={`fixed inset-0 bg-black/20 backdrop-blur-xs transition-all duration-300 ease-out ${isHIWOpen ? 'opacity-100' : 'opacity-0'}`} />

      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4 overflow-y-auto">
          <DialogPanel transition className={`relative w-2/7 min-w-85 h-160 flex flex-col rounded-2xl border border-white/10 bg-neutral-900/95 p-4 lg:p-8 text-neutral-200 shadow-2xl duration-300 ease-out data-closed:transform-[scale(95%)] data-closed:opacity-0`}>
          <button 
            className='absolute size-6 bg-red-500/80 right-4 top-4 rounded-full cursor-pointer'
            onClick={() => setIsHIWOpen(false)} />
            <DialogTitle className="text-3xl font-bold text-white text-center">
              {t('how-it-works')}
            </DialogTitle>
            <p className="mt-4 text-neutral-400 leading-7">
              <Trans
                i18nKey="how-it-works-desc"
                components={{
                  strong: <span className="font-semibold text-white" />
                }}
              />
            </p>
            <div className="mt-8 space-y-8 overflow-y-auto">
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">
                  1. {t("hero-pick-probability")}
                </h2>
                <p className="text-neutral-400 leading-7">
                  <Trans 
                    i18nKey="you-have-played-matches"
                    values={{
                      matches: totalMatches,
                      mode: !rankedTurbo ? 'ranked' : 'turbo',
                      patch: patch
                    }}
                    components={{
                      strong: <span className="font-semibold text-white" />
                    }}
                  />
                </p>
                <div className="mt-4 flex justify-center">
                  <ul className="space-y-2 text-sm text-neutral-300 border border-white/10 bg-white/5 p-4 rounded-lg whitespace-nowrap">
                    <li>
                      <Trans 
                        i18nKey="hero-was-on-your-team"
                        values={{
                          hero: heroesList[data.id].name,
                          games: data.with_games,
                          winrate: (data.with_win * 100).toFixed(2)
                        }}
                        components={{
                          strong: <span className="font-semibold text-white" />
                        }}
                      />
                    </li>
                    <li>
                      <Trans 
                        i18nKey="hero-was-against-you"
                        values={{
                          hero: heroesList[data.id].name,
                          games: data.against_games,
                          winrate: (data.against_win * 100).toFixed(2)
                        }}
                        components={{
                          strong: <span className="font-semibold text-white" />
                        }}
                      />
                    </li>
                  </ul>
                </div>
                <div className='flex justify-center'>
                  <div className="mt-4 rounded-lg bg-black/40 p-3 font-mono text-green-400 whitespace-nowrap w-min">
                    ({data.with_games} + {data.against_games}) / {totalMatches} × 100 = {((data.with_games + data.against_games) / totalMatches * 100).toFixed(2)}%
                  </div>
                </div>
                <p className="mt-3 text-neutral-400">
                  <Trans
                    i18nKey="hero-appears-in-matches"
                    values={{
                      hero: heroesList[data.id].name,
                      percentage: ((data.with_games + data.against_games) / totalMatches * 100).toFixed(2),
                    }}
                    components={{
                      strong: <span className="font-semibold text-white" />
                    }}
                  />
                </p>
              </section>
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">
                  2. {t("win-rate-when-picked")}
                </h2>
                <div className='flex justify-center'>
                  <div className="rounded-lg bg-black/40 p-3 font-mono text-green-400 w-min whitespace-nowrap">
                    ({data.with_games} × {(data.with_win * 100).toFixed(2)}% + {data.against_games} × {(data.against_win * 100).toFixed(2)}%) / ({data.with_games} + {data.against_games}) = {(((data.with_games * (data.with_win * 100)) + (data.against_games * (data.against_win * 100))) / (data.with_games + data.against_games)).toFixed(2)}%
                  </div>
                </div>
                <p className="mt-3 text-neutral-400">
                  <Trans 
                    i18nKey="hero-win-rate-explanation"
                    values={{
                      hero: heroesList[data.id].name,
                      winrate: (((data.with_games * (data.with_win * 100)) + (data.against_games * (data.against_win * 100))) / (data.with_games + data.against_games)).toFixed(2)
                    }}
                    components={{
                      strong: <span className="font-semibold text-white" />,
                      strongRed: <span className="font-semibold text-red-400" />
                    }}
                  />
                </p>
              </section>
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">
                  3. {t("hero-impact")}
                </h2>
                <div className='flex justify-center'>
                  <div className="rounded-lg bg-black/40 p-3 font-mono text-green-400 whitespace-nowrap w-min">
                    50% − {(((data.with_games * (data.with_win * 100)) + (data.against_games * (data.against_win * 100))) / (data.with_games + data.against_games)).toFixed(2)}% = {(50 - ((data.with_games * (data.with_win * 100)) + (data.against_games * (data.against_win * 100))) / (data.with_games + data.against_games)).toFixed(2)}%
                  </div>
                </div>
                <p className="mt-3 text-neutral-400">
                  <Trans
                    i18nKey="hero-impact-explanation"
                    components={{
                      strong: <span className="font-semibold text-white" />
                    }}
                  />
                </p>
              </section>
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">
                  4. {t("ban-value")}
                </h2>
                <div className='flex justify-center'>
                  <div className="flex flex-col items-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4">
                    <p className="font-medium text-emerald-300">
                      {t("ban-value-formula")}
                    </p>
                    <div className="mt-3 rounded bg-black/40 p-3 font-mono text-green-400 whitespace-nowrap w-min">
                      {((data.with_games + data.against_games) / totalMatches * 100).toFixed(2)} × {((50 - ((data.with_games * (data.with_win * 100)) + (data.against_games * (data.against_win * 100))) / (data.with_games + data.against_games)) / 100).toFixed(4)} × 2 = {(((data.with_games + data.against_games) / totalMatches * 100).toFixed(2) * ((50 - ((data.with_games * (data.with_win * 100)) + (data.against_games * (data.against_win * 100))) / (data.with_games + data.against_games)).toFixed(2) / 100) * 2).toFixed(2)}
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-neutral-400">
                  <Trans 
                    i18nKey="hero-receives-ban-value"
                    values={{
                      hero: heroesList[data.id].name,
                      banValue: (((data.with_games + data.against_games) / totalMatches * 100).toFixed(2) * ((50 - ((data.with_games * (data.with_win * 100)) + (data.against_games * (data.against_win * 100))) / (data.with_games + data.against_games)).toFixed(2) / 100) * 2).toFixed(2)
                    }}
                    components={{
                      strong: <span className="font-semibold text-white" />,
                      strongGreen: <span className="font-semibold text-emerald-400" />
                    }}
                  />
                </p>
              </section>
              <section className='flex flex-col items-center'>
                <h2 className="text-xl font-semibold text-white mb-3">
                  {t("what-ban-value-means")}
                </h2>
                <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4 whitespace-nowrap w-min">
                  <p className="text-neutral-300">
                    {t("higher-ban-value")}
                  </p>
                  <ul className="mt-3 space-y-2 text-neutral-300">
                    <li>- {t("appears-frequently-in-your-games")}</li>
                    <li>- {t("lower-than-average-win-rate")}</li>
                    <li>- {t("highest-expected-value")}</li>
                  </ul>
                </div>
              </section>
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">{t("notes")}</h2>
                <ul className="space-y-2 text-neutral-400">
                  <li>-{" "}
                    <Trans
                      i18nKey="only-your-matches-analyzed" 
                      values={{
                        patch: patch
                      }}/>
                  </li>
                  <li>- {t("more-matches-accuracy")}</li>
                  <li>-{" "}
                    <Trans
                      i18nKey="check-your-opendota"
                      components={{
                        a: <a href={`https://www.opendota.com/players/${steam32}/heroes?patch=60`} rel="noopener" rel="noreferrer" target='_blank' className='text-blue-400' />
                      }}
                    />
                  </li>
                  <li>- {t("only-positive-ban-value")}</li>
                  <li>- {t("played-heroes-excluded")}</li>
                </ul>
              </section>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )}
  
  return (
    <>
      {dialogMenu()}
      <header className='flex py-6 2xl:py-8 justify-between items-center w-1/3 min-w-85'>
        <div className='flex text-neutral-400 gap-2'>
          <a href="https://www.reddit.com/user/Winter-Still-3072/" rel='noreferrer noopener' onClick={() => trackEvent("social_click", {platform: "reddit"})}>
            <FaReddit className='size-8 transition-colors duration-300 hover:text-neutral-200' />
          </a>
          <a href="https://steamcommunity.com/id/doodlehateu/" rel='noreferrer noopener' onClick={() => trackEvent("social_click", {platform: "steam"})}>
            <FaSteam className='size-8 transition-colors duration-300 hover:text-neutral-200' />
          </a>
          <a href="https://github.com/bydoodle/ban-value" rel='noreferrer noopener' onClick={() => trackEvent("social_click", {platform: "github"})}>
            <FaGithub className='size-8 transition-colors duration-300 hover:text-neutral-200' />
          </a>
          <a href="https://buymeacoffee.com/nineteenqq" rel='noreferrer noopener' onClick={() => trackEvent("social_click", {platform: "buymeacoffee"})}>
            <SiBuymeacoffee className='size-8 transition-colors duration-300 hover:text-neutral-200' />
          </a>
        </div>
        <div>
          <LanguageSelect options={languages} trackEvent={trackEvent} />
        </div>
      </header>
      <section className={`w-1/3 min-w-85 relative transition-transform duration-1000 flex flex-col items-center justify-center ${top}`} ref={inputRef}>
        <form onSubmit={handleSubmit}>
          <CustomInput
            type='text'
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={'Steam / Dotabuff / Opendota link / Friend ID'}
            button={<FaArrowRight />}
            error={errorMessage ? true : false}
            warning={warningMessage ? true : false}
          />
        </form>
          <div className='flex justify-between items-center w-full mb-4'>
            <div
              className={`relative rounded-full gap-[1px] flex outline-2 outline-neutral-800 bg-neutral-800 cursor-pointer overflow-hidden transition-all duration-1000
                ${playButtonsAnimation}`}
              onClick={(e) => setSwitcherMode(prev => (prev + 1) % 3)}  
            >
              <div className={`absolute w-7 h-6 bg-neutral-700 transition-all duration-300 
                ${switcherMode % 3 === 1 ? 'translate-x-[29px]' : switcherMode % 3 === 2 ? 'translate-x-[59px]' : 0}`}></div>
              <div className={`h-6 w-7 rounded-s-full flex items-center justify-center transition-colors duration-300
                ${switcherMode % 3 === 0 ? 'text-neutral-300' : 'text-neutral-600'}`}>
                <IoMdGrid className='z-1' />
              </div>
              <div className={`h-6 w-7 flex items-center justify-center transition-colors duration-300
                ${switcherMode % 3 === 1 ? 'text-neutral-300' : 'text-neutral-600'}`}>
                <MdOutlineSignalCellularAlt className='-rotate-90 -scale-y-100 z-1' />
              </div>
              <div className={`h-6 w-7 flex items-center justify-center rounded-e-full transition-colors duration-300
                ${switcherMode % 3 === 2 ? 'text-neutral-300' : 'text-neutral-600'}`}>
                <FaChartPie className='z-1' />
              </div>
            </div>
            {/* <ModeSwitcher value={switcherMode} onClick={() => setSwitcherMode(prev => (prev + 1) % 3)} /> */}
            <div className='responsive lg:absolute lg:-translate-x-1/2 lg:left-1/2 flex gap-2 items-center font-light justify-center'>
              <span className={`${!rankedTurbo ? 'text-green-400/80' : 'text-neutral-500'} responsive lg:absolute right-full lg:pr-2 cursor-pointer transition-colors duration-300`} onClick={() => setRankedTurbo(false)}>Ranked</span>
              <CustomSwitch checked={rankedTurbo} onChange={(e) => setRankedTurbo(e.target.checked)} />
              <span className={`${rankedTurbo ? 'text-blue-400/80' : 'text-neutral-500'} responsive lg:absolute left-full lg:pl-2 cursor-pointer transition-colors duration-300`} onClick={() => setRankedTurbo(true)}>Turbo</span>
            </div>
            <button
              className={`relative font-medium flex justify-between gap-2 items-center pl-2 pr-5 py-2 border-0 2xl:border 2xl:border-r-0 rounded-s-md h-8 transition-transform duration-1000 cursor-pointer mr-5
                ${playButtonsAnimation}
                ${!noHeroesInCurrentMode ? 'border-amber-400 text-amber-400' : 'border-neutral-700 text-neutral-700 pointer-events-none'}`}
              onClick={() => {
                if (rankedData || turboData)
                  setIsHIWOpen(true);
                  trackEvent("button_click", { button: "how-it-works" })
                }
              }
            >
              <span className='hidden 2xl:inline-block'>{t('how-it-works')}</span><CiCircleQuestion className='absolute right-0 size-10 rounded-full translate-x-6' />
            </button>
          </div>
          {(warningMessage && !errorMessage) &&
            <div className="input_warning-message mt-4">
                <div className="icon_error">
                  <MdError />
                </div>
              <span>{warningMessage}</span>
            </div>
          }
          {errorMessage &&
            <div className="input_error-message mt-4">
                <div className="icon_error">
                  <IoWarning />
                </div>
              <span>{errorMessage}</span>
            </div>
          }
      </section>
      <section className={`relative transition-transform duration-1000 flex h-full w-1/3 min-w-85 overflow-clip grid grid-cols-1 ${top}`}>
        <div className='w-screen grid grid-cols-3 transition-transform duration-300 min-w-255 mb-10' style={{transform: `translateX(-${switcherMode * 100 / 3}%)`}}>
          {getTable()}
          {getGraph()}
          {getPie()}
        </div>
      </section>
    </>
  );
}
