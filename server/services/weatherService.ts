import type { SeasonalContext, UserProfile } from '../../src/types/ayurveda.ts';
import { filterSeasonalTipsForProfile, isPediatricUser } from './safetyService.ts';

interface RituDefinition {
  rituName: string;
  rituNameHi: string;
  rituSanskrit: string;
  rituSummary: string;
  rituSummaryHi: string;
  considerations: string[];
  considerationsHi: string[];
}

function resolveRituFromCalendarAndWeather(
  monthIndex: number,
  tempC: number | null,
  humidity: number | null
): RituDefinition {
  if (tempC !== null && tempC >= 32) {
    return {
      rituName: 'Grishma-like Warm Conditions',
      rituNameHi: 'ग्रीष्म-सदृश उष्ण मौसम',
      rituSanskrit: 'ग्रीष्म ऋतु',
      rituSummary: 'Warm ambient conditions emphasize hydration, cooling herbs, and lighter spice heat.',
      rituSummaryHi: 'गर्म वातावरण में पर्याप्त जल, शीतल जड़ी-बूटियों और सौम्य मसालों को प्राथमिकता दी जाती है।',
      considerations: [
        'Balance strongly warming spices (black pepper, dry ginger) with cooling aromatics such as fennel or coriander.',
        'Favor fresh, hydrated meals rather than dry, heavily salted packaged snacks.',
      ],
      considerationsHi: [
        'तीखे व उष्ण मसालों (काली मिर्च, सोंठ) को सौंफ या धनिया जैसे शीतल मसालों से संतुलित करें।',
        'सूखे व अधिक नमक वाले स्नैक्स की तुलना में ताज़ा व तरल आहार चुनें।',
      ],
    };
  }

  if (humidity !== null && humidity >= 78 && monthIndex >= 5 && monthIndex <= 8) {
    return {
      rituName: 'Varsha (Monsoon / Humid)',
      rituNameHi: 'वर्षा ऋतु (नमी युक्त मौसम)',
      rituSanskrit: 'वर्षा ऋतु',
      rituSummary: 'High humidity tends to slow digestive readiness; warm, freshly cooked meals are traditionally favored.',
      rituSummaryHi: 'अधिक नमी वाले मौसम में पाचन अग्नि मंद हो सकती है; गर्म व ताज़ा पका भोजन अनुकूल माना जाता है।',
      considerations: [
        'Check packaged foods carefully for moisture-sensitive spoilage or heavy fried oils.',
        'Mild warming spices such as ginger and cumin are classically used in moderation.',
      ],
      considerationsHi: [
        'नमी के मौसम में पैकेटबंद व तले हुए खाद्य पदार्थों की ताज़गी पर विशेष ध्यान दें।',
        'अदरक व जीरे जैसे हल्के उष्ण मसाले संतुलित मात्रा में उपयोगी रहते हैं।',
      ],
    };
  }

  if (monthIndex === 10 || monthIndex === 11) {
    return {
      rituName: 'Hemanta (Early Winter / Cool Transition)',
      rituNameHi: 'हेमन्त ऋतु (प्रारंभिक शीत)',
      rituSanskrit: 'हेमन्त ऋतु',
      rituSummary:
        'Cooler autumn-to-winter air supports steadier digestive capacity and gentle warming spices with wholesome unctuous foods.',
      rituSummaryHi:
        'शरद से शीत की ओर बढ़ते मौसम में पाचन शक्ति अपेक्षाकृत सुदृढ़ रहती है और हल्के गर्म व स्निग्ध आहार अनुकूल माने जाते हैं।',
      considerations: [
        'Warm herbal infusions (ginger, cardamom, tulsi) pair naturally with cool mornings and evenings.',
        'Dry packaged crackers or puffed snacks can feel extra drying in crisp weather unless paired with warm liquids.',
      ],
      considerationsHi: [
        'ठंडी सुबह व शाम में अदरक, इलायची या तुलसी का गुनगुना पेय सहज रहता है।',
        'शुष्क मौसम में सूखे पैकेटबंद स्नैक्स के साथ पर्याप्त गुनगुना तरल लेना उपयोगी होता है।',
      ],
    };
  }

  if (monthIndex === 0 || monthIndex === 1) {
    return {
      rituName: 'Shishira (Late Winter)',
      rituNameHi: 'शिशिर ऋतु (शीत काल)',
      rituSanskrit: 'शिशिर ऋतु',
      rituSummary: 'Cold, dry conditions call for warm, nourishing meals and gentle digestive spices.',
      rituSummaryHi: 'ठंडे व शुष्क मौसम में गर्म, पोषक आहार और सौम्य पाचक मसालों को प्राथमिकता दी जाती है।',
      considerations: [
        'Avoid relying heavily on chilled beverages or excessively dry snacks.',
        'Whole grains, sesame, and mild warming spices align with classical winter guidance.',
      ],
      considerationsHi: [
        'अत्यधिक ठंडे पेय और सूखे स्नैक्स का अधिक सेवन कम रखें।',
        'साबुत अनाज, तिल और हल्के गर्म मसाले शीत ऋतु के अनुकूल माने जाते हैं।',
      ],
    };
  }

  if (monthIndex === 2 || monthIndex === 3) {
    return {
      rituName: 'Vasanta (Spring)',
      rituNameHi: 'वसन्त ऋतु',
      rituSanskrit: 'वसन्त ऋतु',
      rituSummary: 'Transitional spring weather emphasizes lighter, less sugary foods and gentle bitter-pungent herbs.',
      rituSummaryHi: 'वसन्त में हल्का, कम मीठा व कम चिकना आहार तथा तिक्त-कटु मसालों का संतुलित प्रयोग अनुकूल माना जाता है।',
      considerations: [
        'Limit heavy dairy desserts and concentrated added sugars in packaged snacks.',
        'Light spices such as turmeric, black pepper, and ginger help counter spring sluggishness.',
      ],
      considerationsHi: [
        'अत्यधिक मीठे, भारी व डेयरी-प्रधान पैकेटबंद स्नैक्स सीमित रखें।',
        'हल्दी, काली मिर्च व सोंठ जैसे हल्के मसाले ऋतु अनुकूल रहते हैं।',
      ],
    };
  }

  if (monthIndex === 4 || monthIndex === 5) {
    return {
      rituName: 'Grishma (Summer)',
      rituNameHi: 'ग्रीष्म ऋतु',
      rituSanskrit: 'ग्रीष्म ऋतु',
      rituSummary: 'Warm summer conditions favor cooling tastes, gentle hydration, and restraint with fiery spices.',
      rituSummaryHi: 'ग्रीष्म में शीतल, जलयुक्त और कम तीखे आहार का सेवन पारंपरिक रूप से उपयुक्त बताया गया है।',
      considerations: [
        'Watch for concentrated black pepper, dry ginger, or excessive salt in snack blends.',
        'Cooling aromatics such as fennel, cardamom, and coriander fit warmer afternoons.',
      ],
      considerationsHi: [
        'अधिक काली मिर्च, सोंठ या अधिक नमक वाले स्नैक्स से संतुलन रखें।',
        'सौंफ, इलायची और धनिया गर्म दोपहर के लिए सौम्य विकल्प हैं।',
      ],
    };
  }

  return {
    rituName: 'Sharad (Post-Monsoon Autumn)',
    rituNameHi: 'शरद ऋतु',
    rituSanskrit: 'शरद ऋतु',
    rituSummary: 'Clear autumn warmth encourages gentle, non-irritating foods and moderation with sharp or sour additives.',
    rituSummaryHi: 'शरद ऋतु में सौम्य, कम तीखे और कम अम्लीय आहार को संतुलन के लिए उपयुक्त माना गया है।',
    considerations: [
      'Moderate sharp acidity (such as citric acid) and fiery chili/pepper blends.',
      'Sweet-cooling spices like cardamom, fennel, and raisins are traditionally gentle.',
    ],
    considerationsHi: [
      'अधिक खट्टे योजक (जैसे साइट्रिक एसिड) व तेज मिर्च-मसालों में संयम रखें।',
      'इलायची, सौंफ और मुनक्का पारंपरिक रूप से सौम्य माने जाते हैं।',
    ],
  };
}

function mapWeatherCode(code: number | undefined): { en: string; hi: string } {
  if (code === undefined) return { en: 'Seasonal estimate', hi: 'मौसमी अनुमान' };
  if (code === 0) return { en: 'Clear sky', hi: 'साफ़ आसमान' };
  if (code <= 3) return { en: 'Partly cloudy', hi: 'आंशिक बादल' };
  if (code <= 48) return { en: 'Misty / Foggy', hi: 'कोहरा / धुंध' };
  if (code <= 67) return { en: 'Light to moderate rain', hi: 'हल्की से मध्यम वर्षा' };
  if (code <= 77) return { en: 'Cold / Snow showers', hi: 'शीत / हिमपात' };
  if (code <= 82) return { en: 'Rain showers', hi: 'बौछारें' };
  return { en: 'Thunderstorm / Changeable', hi: 'बदलता मौसम' };
}

export function applyProfileSafetyToRitu(
  ritu: RituDefinition,
  profile?: UserProfile
): { considerations: string[]; considerationsHi: string[] } {
  if (!profile) {
    return {
      considerations: ritu.considerations,
      considerationsHi: ritu.considerationsHi,
    };
  }
  if (isPediatricUser(profile)) {
    return { considerations: [], considerationsHi: [] };
  }
  const filtered = filterSeasonalTipsForProfile(
    ritu.considerations,
    ritu.considerationsHi,
    profile
  );
  return {
    considerations: filtered.en,
    considerationsHi: filtered.hi,
  };
}

export async function getSeasonalWeatherContext(
  cityRegion: string,
  profile?: UserProfile,
  monthOverride?: number
): Promise<SeasonalContext> {
  const cleanCity = cityRegion.trim() || 'Mumbai, Maharashtra, India';
  const monthIndex = typeof monthOverride === 'number' ? monthOverride : new Date().getMonth();

  try {
    const parts = cleanCity
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    const queryCity = parts[0] || 'Mumbai';
    const hintParts = parts.slice(1).map((p) => p.toLowerCase());

    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryCity)}&count=5&language=en&format=json`,
      { signal: AbortSignal.timeout(4000) }
    );

    if (geoRes.ok) {
      const geoData = (await geoRes.json()) as {
        results?: Array<{
          latitude: number;
          longitude: number;
          name: string;
          admin1?: string;
          country?: string;
        }>;
      };
      const results = geoData.results ?? [];
      const loc =
        (hintParts.length > 0
          ? results.find((r) => {
              const haystack = `${r.admin1 ?? ''} ${r.country ?? ''}`.toLowerCase();
              return hintParts.every((h) => haystack.includes(h));
            })
          : undefined) ?? results[0];

      if (loc) {
        const wxRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,weather_code`,
          { signal: AbortSignal.timeout(4000) }
        );

        if (wxRes.ok) {
          const wxData = (await wxRes.json()) as {
            current?: {
              temperature_2m?: number;
              relative_humidity_2m?: number;
              weather_code?: number;
            };
          };
          const tempC =
            typeof wxData.current?.temperature_2m === 'number'
              ? Math.round(wxData.current.temperature_2m * 10) / 10
              : null;
          const humidity =
            typeof wxData.current?.relative_humidity_2m === 'number'
              ? Math.round(wxData.current.relative_humidity_2m)
              : null;
          const cond = mapWeatherCode(wxData.current?.weather_code);
          const ritu = resolveRituFromCalendarAndWeather(monthIndex, tempC, humidity);
          const safeTips = applyProfileSafetyToRitu(ritu, profile);

          const displayParts = [loc.name];
          if (loc.admin1 && loc.admin1.toLowerCase() !== loc.name.toLowerCase()) {
            displayParts.push(loc.admin1);
          }
          if (loc.country) {
            displayParts.push(loc.country);
          }

          return {
            cityRegion: displayParts.join(', '),
            temperatureC: tempC,
            humidityPercent: humidity,
            weatherCondition: cond.en,
            weatherConditionHi: cond.hi,
            weatherSource: 'live-open-meteo',
            rituName: ritu.rituName,
            rituNameHi: ritu.rituNameHi,
            rituSanskrit: ritu.rituSanskrit,
            rituSummary: ritu.rituSummary,
            rituSummaryHi: ritu.rituSummaryHi,
            seasonalConsiderations: safeTips.considerations,
            seasonalConsiderationsHi: safeTips.considerationsHi,
          };
        }
      }
    }
  } catch (error) {
    console.warn('Weather lookup failed, using calendar Ritu fallback:', error);
  }

  const fallbackRitu = resolveRituFromCalendarAndWeather(monthIndex, null, null);
  const safeFallbackTips = applyProfileSafetyToRitu(fallbackRitu, profile);

  return {
    cityRegion: cleanCity,
    temperatureC: null,
    humidityPercent: null,
    weatherCondition: 'Calendar-based Ritu estimate (live weather unavailable)',
    weatherConditionHi: 'कैलेंडर आधारित ऋतु अनुमान (लाइव मौसम उपलब्ध नहीं)',
    weatherSource: 'seasonal-fallback',
    rituName: fallbackRitu.rituName,
    rituNameHi: fallbackRitu.rituNameHi,
    rituSanskrit: fallbackRitu.rituSanskrit,
    rituSummary: fallbackRitu.rituSummary,
    rituSummaryHi: fallbackRitu.rituSummaryHi,
    seasonalConsiderations: safeFallbackTips.considerations,
    seasonalConsiderationsHi: safeFallbackTips.considerationsHi,
  };
}
