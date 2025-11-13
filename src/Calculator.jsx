// src/Calculator.jsx
import React, { useState, useEffect } from "react";
import "./calculator.css";

const TECLAS = [
  "C","←","%","/",
  "7","8","9","*",
  "4","5","6","-",
  "1","2","3","+",
  "0",".","="
];

export default function Calculadora() {
  const [display, setDisplay] = useState("0");
  const [previo, setPrevio] = useState(null);      // valor acumulado
  const [operacion, setOperacion] = useState(null); // operador pendiente
  const [overwrite, setOverwrite] = useState(true); // modo sobrescritura

  // ---- Entrada de dígitos y punto ----
  function inputDigito(d) {
    if (overwrite) {
      setDisplay(d === "." ? "0." : d);
      setOverwrite(false);
    } else {
      if (d === "." && display.includes(".")) return; // evita dos puntos
      setDisplay(display === "0" && d !== "." ? d : display + d);
    }
  }

  // ---- Borrar todo ----
  function clearAll() {
    setDisplay("0");
    setPrevio(null);
    setOperacion(null);
    setOverwrite(true);
  }

  // ---- Borrar último carácter ----
  function backspace() {
    if (overwrite) return;
    setDisplay(prev => {
      if (prev.length <= 1) return "0";
      const next = prev.slice(0, -1);
      return (next === "-" || next === "-0") ? "0" : next;
    });
  }

  // ---- Porcentaje ----
  function percent() {
    const valor = parseFloat(display || "0");
    setDisplay(String(valor / 100));
    setOverwrite(true);
  }

  // ---- Elegir operador (+ - * /) ----
  function chooseOp(nextOp) {
    const current = parseFloat(display || "0");

    if (previo == null) {
      setPrevio(current);
    } else if (!overwrite) {
      const result = computar(previo, current, operacion ?? nextOp);
      setPrevio(result);
      setDisplay(String(result));
    }

    setOperacion(nextOp);
    setOverwrite(true);
  }

  // ---- Igual ----
  function equals() {
    if (operacion == null || previo == null) return;
    const current = parseFloat(display || "0");
    const result = computar(previo, current, operacion);
    setDisplay(String(result));
    setPrevio(null);
    setOperacion(null);
    setOverwrite(true);
  }

  // ---- Núcleo de cálculo ----
  function computar(a, b, op) {
    switch (op) {
      case "+": return a + b;
      case "-": return a - b;
      case "*": return a * b;
      case "/": return b === 0 ? NaN : a / b;
      default:  return b;
    }
  }

  // ---- Teclado físico ----
  function teclado(e) {
    const k = e.key;
    if (/\d/.test(k)) return inputDigito(k);
    if (k === ".") return inputDigito(".");
    if (k === "Backspace") return backspace();
    if (k === "Escape") return clearAll();
    if (k === "Enter" || k === "=") return equals();
    if (["+","-","*","/"].includes(k)) return chooseOp(k);
    if (k === "%") return percent();
  }

  useEffect(() => {
    window.addEventListener("keydown", teclado);
    return () => window.removeEventListener("keydown", teclado);
  }, [display, previo, operacion, overwrite]);

  // ---- Click en botones ----
  function clickTecla(k) {
    if (/\d/.test(k) || k === ".") return inputDigito(k);
    if (k === "C") return clearAll();
    if (k === "←") return backspace();
    if (k === "%") return percent();
    if (k === "=") return equals();
    if (["+","-","*","/"].includes(k)) return chooseOp(k);
  }

  return (
    <div className="calc">
      <div className="display" title={display}>{display}</div>
      <div className="keys">
        {TECLAS.map((k) => (
          <button
            key={k}
            className={claseTecla(k)}
            onClick={() => clickTecla(k)}
            aria-label={`tecla ${k}`}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---- Estilos por tipo de tecla (clases CSS) ----
function claseTecla(k) {
  if (k === "=") return "key equal";
  if (["+","-","*","/"].includes(k)) return "key op";
  if (["C","←","%"].includes(k)) return "key meta";
  if (k === "0") return "key zero";
  return "key";
}
