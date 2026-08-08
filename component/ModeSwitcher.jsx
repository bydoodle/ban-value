import React, { useState } from "react";
import PropTypes from 'prop-types'

ModeSwitcher.propTypes = {
    value: PropTypes.number,
    onClick: PropTypes.func
}

export default function ModeSwitcher({
    value,
    onClick
}) {
    return (
        <>
            <div className="mode-switcher_wrap" onClick={onClick}>
                <div 
                    className={`switcher ${value === 1 ? 'translate-x-6' : value === 2 ? 'translate-x-12' : 'translate-x-0'}`}
                >
                </div>
            </div>
        </>
    )
}

