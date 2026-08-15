import React, { useState } from "react";

const CustomInput = ({ ...props }) => {
    return (
        <>
            <div className="input_wrapp">
                <div className={`input_container ${props.error ? 'outline outline-red-500' : props.warning ? 'outline outline-yellow-500' : 'outline outline-neutral-950'}`}>
                    {props.icon &&
                        <div className="input_icon">
                            {props.icon}
                        </div>}
                    <input
                        type={props.type}
                        placeholder={props.placeholder}
                        value={props.value}
                        onChange={props.onChange}
                        name={props.name}
                    />
                    {props.button &&
                        <button className="input_button" type="submit">
                            {props.button}
                        </button>}
                </div>
            </div>
        </>
    )
}

export default CustomInput