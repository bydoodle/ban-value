import React, { useState } from "react";
import i18n from "../src/i18n";

const LanguageSelect = ({ options, trackEvent }) => {
    const [selectedLng, setSelectedLng] = useState(
        localStorage.getItem("language") || "en"
    );
    const [isLngMenuOpen, setIsLngMenuOpen] = useState(false);

    const handleSelectChange = (lng) => {
        setSelectedLng(lng);
        localStorage.setItem("language", lng);
        i18n.changeLanguage(lng);
        
        trackEvent("language_change", {
            language: lng,
        });

        setIsLngMenuOpen(false);
    };

    return (
        <div className="relative text-neutral-200 flex justify-center">
            <button
              className={`flex items-center justify-center gap-2 ${isLngMenuOpen ? 'border-neutral-200/20' : 'border-transparent'} border border-b-0 w-10 py-1 rounded-t-md cursor-pointer`}
              onClick={() => setIsLngMenuOpen(prev => !prev)}
            >
                {selectedLng.toUpperCase()}
            </button>
            <div className={`z-100 bg-neutral-900/80 backdrop-blur-xs absolute top-8 flex flex-col gap-1 border border-t-0 border-neutral-200/20 p-1 w-10 rounded-b-md ${isLngMenuOpen ? 'flex' : 'hidden'}`}>
            {options.map((option) => (
                option !== selectedLng ? (
                <div key={option} onClick={() => handleSelectChange(option)} className="flex justify-center w-full gap-2 px-2 py-1 rounded-sm hover:bg-neutral-400/10 cursor-pointer">
                    <span>{option.toUpperCase()}</span>
                </div>)
                : ''
            ))}
            </div>
        </div>
    )
}

export default LanguageSelect;