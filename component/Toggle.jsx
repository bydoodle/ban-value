import React, { useRef } from "react";
import PropTypes from 'prop-types'

Toggle.propTypes = {
    onChange: PropTypes.func,
    value: PropTypes.string,
    name: PropTypes.string,
    checked: PropTypes.bool
}

export default function Toggle({
    checked,
    onChange,
    name,
    value,
}) {
    return (
        <label className={`toggle-switch ${!checked ? "bg-green-400/50" : "bg-blue-400"}`}>
            <input
                onChange={onChange}
                className="toggle-checkbox"
                type="checkbox"
                checked={checked}
            />
            <span className="toggle"></span>
        </label>
    );
}