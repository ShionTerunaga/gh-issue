#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { createRequire, findPackageJSON } from "node:module";
import { copyFile, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify, styleText } from "node:util";
import process$1, { stdin, stdout } from "node:process";
import f__default, * as f$2 from "node:readline";
import { ReadStream } from "node:tty";
import { execFile, spawnSync } from "node:child_process";
import { dirname as dirname$1, join as join$1 } from "path";
import { randomInt, randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { fileURLToPath as fileURLToPath$1 } from "url";
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
var __require = /* #__PURE__ */ (() => createRequire(import.meta.url))();
// node_modules/.pnpm/gunshi@1.0.0/node_modules/gunshi/lib/shared-90986975.js
/**
* forked from `nodejs/node` (`pkgjs/parseargs`)
* repository url: https://github.com/nodejs/node (https://github.com/pkgjs/parseargs)
* code url: https://github.com/nodejs/node/blob/main/lib/internal/util/parse_args/parse_args.js
*
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const HYPHEN_CHAR = "-";
const HYPHEN_CODE = HYPHEN_CHAR.codePointAt(0);
const EQUAL_CHAR = "=";
const EQUAL_CODE = EQUAL_CHAR.codePointAt(0);
const ARRAY_ITERATOR = Array.prototype[Symbol.iterator];
const SHORT_OPTION_PREFIX = HYPHEN_CHAR;
const LONG_OPTION_PREFIX = "--";
const NEGATIVE_NUMBER_START = /^-\.?\d/;
function parseArgs(args, options = {}) {
	const { allowCompatible = false, allowNegativeNumbers = false } = options;
	const tokens = [];
	const list = Array.isArray(args) && args[Symbol.iterator] === ARRAY_ITERATOR ? args : [...args];
	let index = -1;
	for (let next = 0; next < list.length; next++) {
		const arg = list[next];
		if (arg == void 0) break;
		index++;
		const length = arg.length;
		if (arg.codePointAt(0) !== HYPHEN_CODE || length < 2) {
			tokens.push({
				kind: "positional",
				index,
				value: arg
			});
			continue;
		}
		if (arg.codePointAt(1) !== HYPHEN_CODE) {
			if (allowNegativeNumbers && NEGATIVE_NUMBER_START.test(arg)) {
				tokens.push({
					kind: "positional",
					index,
					value: arg
				});
				continue;
			}
			if (length === 2) {
				tokens.push({
					kind: "option",
					name: arg.charAt(1),
					rawName: arg,
					index,
					value: void 0,
					inlineValue: void 0
				});
				continue;
			}
			for (let i = 1; i < length; i++) {
				const code = arg.charCodeAt(i);
				if (code === HYPHEN_CODE) {
					if (allowCompatible) {
						tokens.push({
							kind: "option-terminator",
							index
						});
						for (let j = i + 1; j < length; j++) tokens.push({
							kind: "positional",
							index: ++index,
							value: `${SHORT_OPTION_PREFIX}${arg.charAt(j)}`
						});
						pushPositionals(tokens, list, next + 1, index);
						return tokens;
					}
					tokens.push({
						kind: "option",
						index,
						value: arg.slice(i),
						inlineValue: false
					});
					break;
				}
				if (code === EQUAL_CODE && i > 1 && !allowCompatible) {
					tokens.push({
						kind: "option",
						index,
						value: arg.slice(i + 1),
						inlineValue: true
					});
					break;
				}
				const name = arg.charAt(i);
				tokens.push({
					kind: "option",
					name,
					rawName: `${SHORT_OPTION_PREFIX}${name}`,
					index,
					value: void 0,
					inlineValue: void 0
				});
			}
			continue;
		}
		if (length === 2) {
			tokens.push({
				kind: "option-terminator",
				index
			});
			pushPositionals(tokens, list, next + 1, index);
			return tokens;
		}
		if (!arg.includes(EQUAL_CHAR, 3)) {
			tokens.push({
				kind: "option",
				name: arg.slice(2),
				rawName: arg,
				index,
				value: void 0,
				inlineValue: void 0
			});
			continue;
		}
		const equalIndex = arg.indexOf(EQUAL_CHAR);
		const longOption = arg.slice(2, equalIndex);
		tokens.push({
			kind: "option",
			name: longOption,
			rawName: `${LONG_OPTION_PREFIX}${longOption}`,
			index,
			value: arg.slice(equalIndex + 1),
			inlineValue: true
		});
	}
	return tokens;
}
function pushPositionals(tokens, list, next, index) {
	for (let i = next; i < list.length; i++) tokens.push({
		kind: "positional",
		index: ++index,
		value: list[i]
	});
}
function isShortOption(arg) {
	return arg.length === 2 && arg.codePointAt(0) === HYPHEN_CODE && arg.codePointAt(1) !== HYPHEN_CODE;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const PURE_PARSE = Symbol.for("args-tokens.pureParse");
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
function kebabnize$1(str) {
	if (typeof str !== "string") return str.replace(/[A-Z]/g, (match, offset) => (offset > 0 ? "-" : "") + match.toLowerCase());
	let result = "";
	let start = 0;
	for (let i = 0; i < str.length; i++) {
		const code = str.charCodeAt(i);
		if (code >= 65 && code <= 90) {
			result += `${str.slice(start, i)}${i > 0 ? "-" : ""}${String.fromCharCode(code + 32)}`;
			start = i + 1;
		}
	}
	return start === 0 ? str : result + str.slice(start);
}
function formatChoices(choices) {
	return choices.map((value) => JSON.stringify(value)).join(", ");
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const ArgsValidationErrorKeys = {
	requiredOption: "err:arg:required-option",
	requiredPositional: "err:arg:required-positional",
	invalidType: "err:arg:invalid-type",
	invalidChoice: "err:arg:invalid-choice",
	customParse: "err:arg:custom-parse",
	unknownOption: "err:arg:unknown-option",
	unexpectedValue: "err:arg:unexpected-value",
	missingValue: "err:arg:missing-value",
	conflict: "err:arg:conflict",
	invalidDefault: "err:arg:invalid-default",
	unexpectedPositional: "err:arg:unexpected-positional",
	tooSmall: "err:arg:too-small",
	tooLarge: "err:arg:too-large",
	tooShort: "err:arg:too-short",
	tooLong: "err:arg:too-long",
	patternMismatch: "err:arg:pattern-mismatch"
};
const ARGS_VALIDATION_ERROR_BRAND = Symbol.for("args-tokens.ArgsValidationError");
var ArgsValidationError = class extends Error {
	code;
	values;
	constructor(message, options = {}) {
		super(message, { cause: options.cause });
		this.name = "ArgsValidationError";
		this.code = options.code;
		this.values = options.values ?? {};
		Object.defineProperty(this, ARGS_VALIDATION_ERROR_BRAND, {
			value: true,
			enumerable: false,
			writable: false,
			configurable: false
		});
	}
};
function isArgsValidationError$1(error) {
	if (error instanceof ArgsValidationError) return true;
	if (typeof error !== "object" || error === null) return false;
	if (!Object.hasOwn(error, ARGS_VALIDATION_ERROR_BRAND) || error[ARGS_VALIDATION_ERROR_BRAND] !== true) return false;
	const values = error.values;
	return typeof values === "object" && values !== null;
}
const SKIP_POSITIONAL_DEFAULT = -1;
const OTHER_FORM = 0;
const LONG_FORM = 1;
const SHORT_FORM = 2;
const INVALID$1 = Symbol("invalid");
function resolveArgs(args, tokens, { shortGrouping = false, skipPositional = SKIP_POSITIONAL_DEFAULT, toKebab = false, passthrough = false, positionalsFromRest = false } = {}) {
	const skipPositionalIndex = typeof skipPositional === "number" ? Math.max(skipPositional, SKIP_POSITIONAL_DEFAULT) : SKIP_POSITIONAL_DEFAULT;
	const argEntries = Object.keys(args).length > 0 ? Object.entries(args) : [];
	const booleans = [];
	for (let i = 0; i < argEntries.length; i++) {
		const entry = argEntries[i];
		const schema = entry[1];
		const type = schema.type;
		if (type === "boolean") booleans.push(entry);
		else if (type !== "string" && type !== "positional" && type !== "number") checkSchema(entry[0], schema, toKebab);
	}
	let booleanNames;
	let rest = [];
	const positionals = [];
	const afterTerminator = positionalsFromRest ? positionals : rest;
	let countBeforeRest = 0;
	const positionalIndexes = passthrough ? [] : void 0;
	const options = [];
	let current;
	let terminated = false;
	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		const kind = token.kind;
		if (kind === "positional") {
			if (terminated) {
				afterTerminator.push(token.value);
				continue;
			}
			if (current !== void 0) {
				const option = current;
				current = void 0;
				if (option.value === void 0) {
					if (!(option.form === SHORT_FORM ? isBooleanShortOption(booleans, option.name) : isBooleanLongOption(booleans, booleanNames ??= createBooleanNames(booleans, toKebab), option.name))) {
						option.value = token.value;
						option.valueIndex = token.index;
						continue;
					}
				}
			}
			positionals.push(token.value);
			if (positionalIndexes !== void 0) positionalIndexes.push(token.index);
			continue;
		}
		if (kind !== "option") {
			if (kind === "option-terminator" && !terminated) {
				terminated = true;
				countBeforeRest = positionals.length;
			}
			current = void 0;
			continue;
		}
		const rawName = token.rawName;
		if (!rawName) {
			if (current !== void 0) {
				if (current.form !== SHORT_FORM) current = void 0;
				else if (current.index == token.index) {
					const letters = current.value;
					current.value = letters === void 0 ? token.value : `${letters}${token.inlineValue ? "=" : ""}${token.value ?? ""}`;
					current.inlineValue = token.inlineValue;
					current = void 0;
				}
			}
		} else if (rawName.startsWith("--")) {
			const option = createGivenOption(token, rawName, rawName.length > 2 ? LONG_FORM : OTHER_FORM);
			options.push(option);
			if (token.inlineValue) {
				option.value = token.value;
				current = void 0;
			} else current = option;
		} else if (isShortOption(rawName)) {
			if (current !== void 0 && current.form === SHORT_FORM && current.index === token.index) {
				if (!shortGrouping) {
					current.value = (current.value ?? "") + (token.name ?? "");
					continue;
				}
				current.value = token.value;
			}
			current = createGivenOption(token, rawName, SHORT_FORM);
			options.push(current);
		}
	}
	const values = Object.create(null);
	const explicit = Object.create(null);
	const errors = [];
	const givenSchemas = [];
	let requiredPositionalsAfter;
	let position = skipPositionalIndex > SKIP_POSITIONAL_DEFAULT ? Math.min(Math.floor(skipPositionalIndex) + 1, positionals.length) : 0;
	for (let i = 0; i < argEntries.length; i++) {
		const entry = argEntries[i];
		const rawArg = entry[0];
		const schema = entry[1];
		const arg = toKebab || schema.toKebab ? kebabnize$1(rawArg) : rawArg;
		const type = schema.type;
		let given = false;
		if (type === "positional") {
			const available = positionals.length - position;
			if (schema.multiple) {
				let count = 0;
				if (available > 0) {
					requiredPositionalsAfter ??= countRequiredPositionalsAfter(argEntries);
					count = Math.max(available - requiredPositionalsAfter[argEntries.length - 1 - i], 0);
				}
				if (count > 0) {
					const end = position + count;
					if (typeof schema.parse === "function") {
						const parsed = [];
						for (; position < end; position++) {
							const value = parseSchemaValue(positionals[position], rawArg, arg, schema, errors);
							if (value !== INVALID$1) parsed.push(value);
						}
						values[rawArg] = parsed;
					} else {
						values[rawArg] = positionals.slice(position, end);
						position = end;
					}
					given = true;
				} else if (schema.required) errors.push(createRequireError(rawArg, arg, schema));
				else if (hasDefault(schema)) values[rawArg] = getDefaultValue(schema);
			} else {
				const required = shouldRequireMissingSinglePositional(schema);
				if (available > 0 && !required) {
					requiredPositionalsAfter ??= countRequiredPositionalsAfter(argEntries);
					given = available > requiredPositionalsAfter[argEntries.length - 1 - i];
				} else given = available > 0;
				if (given) {
					const value = positionals[position++];
					if (typeof schema.parse === "function") {
						const parsed = parseSchemaValue(value, rawArg, arg, schema, errors);
						if (parsed !== INVALID$1) values[rawArg] = parsed;
					} else values[rawArg] = value;
				} else if (required) errors.push(createRequireError(rawArg, arg, schema));
				else if (hasDefault(schema)) values[rawArg] = schema.default;
			}
			explicit[rawArg] = given;
			if (given) givenSchemas.push(i);
			continue;
		}
		if (schema.required && !isRequiredOptionGiven(options, arg, schema)) {
			errors.push(createRequireError(rawArg, arg, schema));
			explicit[rawArg] = false;
			continue;
		}
		let resolved = false;
		let value;
		let short = options.length === 0 ? void 0 : schema.short;
		let negatable = type === "boolean" && options.length > 0 && schema.negatable === true;
		for (let j = 0; j < options.length; j++) {
			const option = options[j];
			if (option.form === LONG_FORM ? option.name !== arg && !(negatable && isNegatedName(option.name, arg)) : option.form !== SHORT_FORM || option.name !== short) continue;
			option.matched = true;
			given = true;
			let parsed = INVALID$1;
			if (schema.type !== "boolean" && option.value === void 0) errors.push(createMissingValueError(rawArg, arg, schema, findOptionLikeNextArgument(tokens, options, j, argEntries, toKebab)));
			else if (schema.required && schema.type !== "boolean" && !option.value) errors.push(createRequireError(rawArg, arg, schema));
			else {
				parsed = parse(option, rawArg, arg, schema, errors);
				short = schema.short;
				negatable = schema.type === "boolean" && schema.negatable === true;
			}
			if (parsed !== INVALID$1) {
				if (schema.multiple) {
					value ||= [];
					value.push(parsed);
				} else value = parsed;
				resolved = true;
			}
		}
		if (resolved) values[rawArg] = value;
		else if (schema.default != null) {
			if (hasDefaultOutsideChoices(schema)) errors.push(createDefaultChoiceError(rawArg, arg, schema));
			else values[rawArg] = getDefaultValue(schema);
		}
		explicit[rawArg] = given;
		if (given) givenSchemas.push(i);
	}
	if (hasConflicts(argEntries, givenSchemas)) errors.push(...checkConflicts(args, explicit, toKebab, findActualInputNames(argEntries, options, toKebab)));
	if (positionalsFromRest && terminated) rest = positionals.splice(Math.max(position, countBeforeRest));
	const result = {
		values,
		positionals,
		rest,
		error: errors.length > 0 ? new AggregateError(errors) : void 0,
		explicit
	};
	if (positionalIndexes === void 0) return result;
	return {
		...result,
		passthroughIndices: collectPassthroughIndices(tokens, options, positionalIndexes, position, rest.length)
	};
}
function checkSchema(rawArg, schema, toKebab) {
	if (typeof schema.parse === "function" || schema.type === "enum" && Array.isArray(schema.choices)) return;
	const option = toKebab || schema.toKebab ? kebabnize$1(rawArg) : rawArg;
	if (schema.type === "custom") throw new TypeError(`argument '${option}' should have a 'parse' function`);
	if (schema.type === "enum") throw new TypeError(`argument '${option}' should have a 'choices' array`);
	throw new Error(`Unsupported argument type '${schema.type}' for option '${option}'`);
}
function createGivenOption(token, rawName, form) {
	return {
		form,
		name: token.name,
		rawName,
		index: token.index,
		value: void 0,
		inlineValue: token.inlineValue,
		matched: false,
		valueIndex: -1
	};
}
function isNegatedName(name, option) {
	return name !== void 0 && name.length === option.length + 3 && name.startsWith("no-") && name.endsWith(option);
}
function isRequiredOptionGiven(options, arg, schema) {
	const short = schema.short;
	const negatable = schema.type === "boolean" && schema.negatable === true;
	for (let i = 0; i < options.length; i++) {
		const option = options[i];
		if (option.form === LONG_FORM ? option.name === arg || negatable && isNegatedName(option.name, arg) : option.form === SHORT_FORM && !!short && option.name === short) return true;
	}
	return false;
}
function hasConflicts(argEntries, given) {
	for (let i = 0; i < given.length; i++) if (argEntries[given[i]][1].conflicts) return true;
	return false;
}
function findActualInputNames(argEntries, options, toKebab) {
	const names = /* @__PURE__ */ new Map();
	for (let i = 0; i < argEntries.length; i++) {
		const rawArg = argEntries[i][0];
		const schema = argEntries[i][1];
		if (schema.type === "positional") continue;
		const arg = toKebab || schema.toKebab ? kebabnize$1(rawArg) : rawArg;
		for (let j = 0; j < options.length; j++) {
			const option = options[j];
			if (option.form === LONG_FORM ? option.name === arg || isNegatedOption(option, arg, schema) : option.form === SHORT_FORM && option.name === schema.short) names.set(rawArg, option.form === SHORT_FORM ? `-${option.name}` : option.rawName);
		}
	}
	return names;
}
function createBooleanNames(booleans, toKebab) {
	const names = [];
	for (let i = 0; i < booleans.length; i++) {
		const rawArg = booleans[i][0];
		names.push(toKebab || booleans[i][1].toKebab ? kebabnize$1(rawArg) : rawArg);
	}
	return names;
}
function isBooleanLongOption(booleans, names, name) {
	for (let i = 0; i < names.length; i++) if (name === names[i]) return true;
	if (typeof name !== "string" || !name.startsWith("no-")) return false;
	for (let i = 0; i < names.length; i++) if (isNegatedName(name, names[i]) && booleans[i][1].negatable === true) return true;
	return false;
}
function isBooleanShortOption(booleans, name) {
	for (let i = 0; i < booleans.length; i++) if (booleans[i][1].short === name) return true;
	return false;
}
function collectPassthroughIndices(tokens, options, positionalIndexes, taken, restCount) {
	const count = tokens.length === 0 ? 0 : tokens[tokens.length - 1].index + 1;
	const given = new Uint8Array(count);
	for (let i = 0; i < options.length; i++) {
		const option = options[i];
		if (!option.matched) {
			given[option.index] = 1;
			if (option.valueIndex !== -1) given[option.valueIndex] = 1;
		}
	}
	for (let i = taken; i < positionalIndexes.length; i++) given[positionalIndexes[i]] = 1;
	for (let i = tokens.length - restCount; i < tokens.length; i++) given[tokens[i].index] = 1;
	const indices = [];
	for (let i = 0; i < count; i++) if (given[i] === 1) indices.push(i);
	return indices;
}
function isNegatedOption(token, option, schema) {
	return schema.type === "boolean" && schema.negatable === true && isNegatedName(token.name, option);
}
function parse(token, rawArg, option, schema, errors) {
	if (schema.type === "enum" && schema.choices && !schema.choices.includes(token.value)) return invalid(errors, createChoiceError(rawArg, option, schema, token.value));
	if (typeof schema.parse === "function") {
		if (schema.type === "boolean") {
			const boolValue = resolveBooleanValue(token, rawArg, option, schema, errors);
			return boolValue === INVALID$1 ? INVALID$1 : parseSchemaValue(String(boolValue), rawArg, option, schema, errors);
		}
		return parseSchemaValue(token.value, rawArg, option, schema, errors);
	}
	switch (schema.type) {
		case "string": return typeof token.value === "string" ? token.value : invalid(errors, createTypeError(rawArg, option, schema, token.value));
		case "boolean": return resolveBooleanValue(token, rawArg, option, schema, errors);
		case "number":
			if (typeof token.value !== "string" || !isNumeric(token.value)) return invalid(errors, createTypeError(rawArg, option, schema, token.value));
			return +token.value;
		case "enum": return token.value;
		case "custom": throw new TypeError(`argument '${option}' should have a 'parse' function`);
		default: throw new Error(`Unsupported argument type '${schema.type}' for option '${option}'`);
	}
}
function resolveBooleanValue(token, rawArg, option, schema, errors) {
	const negated = isNegatedOption(token, option, schema);
	if (!token.inlineValue) return !negated;
	if (negated) return invalid(errors, createUnexpectedValueError(rawArg, option, schema, token));
	if (token.value !== "true" && token.value !== "false") return invalid(errors, createTypeError(rawArg, option, schema, token.value));
	return token.value === "true";
}
function parseSchemaValue(value, rawArg, option, schema, errors) {
	try {
		return schema.parse(value);
	} catch (error) {
		return invalid(errors, createCustomParseError(error, rawArg, option, schema, value));
	}
}
function invalid(errors, error) {
	errors.push(error);
	return INVALID$1;
}
function createRequireError(rawArg, option, schema) {
	return new ArgResolveError(schema.type === "positional" ? `Positional argument '${option}' is required` : `Option ${createOptionDisplayName(option, schema)} is required`, option, "required", schema, {
		code: schema.type === "positional" ? ArgsValidationErrorKeys.requiredPositional : ArgsValidationErrorKeys.requiredOption,
		values: schema.type === "positional" ? {
			displayName: createArgumentDisplayName(option, schema),
			name: rawArg
		} : {
			displayName: createOptionDisplayName(option, schema),
			name: rawArg
		}
	});
}
function hasDefault(schema) {
	return schema.default != null;
}
function getDefaultValue(schema) {
	const value = schema.default;
	return schema.multiple && !Array.isArray(value) ? [value] : value;
}
function hasDefaultOutsideChoices(schema) {
	const defaultType = typeof schema.default;
	if (schema.type !== "enum" || !Array.isArray(schema.choices) || defaultType !== "string" && defaultType !== "number" && defaultType !== "boolean" || schema.choices.includes(schema.default)) return false;
	const { parse } = schema;
	if (typeof parse !== "function") return true;
	try {
		return hasPureParseBrand(parse);
	} catch {
		return false;
	}
}
function shouldRequireMissingSinglePositional(schema) {
	if (schema.required === true) return true;
	if (schema.required === false) return false;
	return !hasDefault(schema);
}
function getRequiredPositionalInputCount(schema) {
	if (schema.type !== "positional") return 0;
	if (schema.multiple) return schema.required === true ? 1 : 0;
	return shouldRequireMissingSinglePositional(schema) ? 1 : 0;
}
function countRequiredPositionalsAfter(argEntries) {
	const counts = [];
	let count = 0;
	for (let i = argEntries.length - 1; i >= 0; i--) {
		const schema = argEntries[i][1];
		counts.push(schema.type === "positional" ? count : 0);
		count += getRequiredPositionalInputCount(schema);
	}
	return counts;
}
var ArgResolveError = class extends ArgsValidationError {
	name;
	schema;
	type;
	constructor(message, name, type, schema, options = {}) {
		super(message, options);
		this.name = name;
		this.type = type;
		this.schema = schema;
	}
};
function isNumeric(str) {
	return str.trim() !== "" && !isNaN(str);
}
function createTypeError(rawArg, option, schema, actual, expected = schema.type) {
	return new ArgResolveError(`Invalid value for ${createOptionDisplayName(option, schema)}: expected ${expected}`, option, "type", schema, {
		code: ArgsValidationErrorKeys.invalidType,
		values: {
			displayName: createOptionDisplayName(option, schema),
			name: rawArg,
			expected,
			...actual != null ? { actual } : {}
		}
	});
}
function createMissingValueError(rawArg, option, schema, next) {
	const displayName = createOptionDisplayName(option, schema);
	const suggestion = next === void 0 || !acceptsSuggestedValue(schema, next) ? void 0 : `--${option}=${next}`;
	const hint = suggestion === void 0 ? "" : ` (to pass '${next}' as its value, write '${suggestion}')`;
	const choices = schema.choices ?? [];
	return new ArgResolveError(`Option ${displayName} requires a value${hint}`, option, "type", schema, {
		code: ArgsValidationErrorKeys.missingValue,
		values: {
			displayName,
			name: rawArg,
			expected: schema.type === "custom" ? schema.metavar ?? schema.type : schema.type,
			...schema.type === "enum" ? {
				choices: formatChoices(choices),
				choiceValues: [...choices]
			} : {},
			...suggestion === void 0 ? {} : {
				next,
				suggestion
			}
		}
	});
}
function findOptionLikeNextArgument(tokens, options, position, argEntries, toKebab) {
	const token = options[position];
	for (let i = position + 1; i < options.length; i++) if (options[i].index === token.index) return;
	const nextArg = tokens.filter((t) => t.index === token.index + 1);
	if (nextArg.length === 0 || nextArg.some((t) => t.kind !== "option" || t.rawName == null)) return;
	let text;
	let known;
	if (nextArg.length === 1 && nextArg[0].rawName.startsWith("--")) {
		const [option] = nextArg;
		text = option.inlineValue ? `${option.rawName}=${option.value}` : option.rawName;
		known = createKnownOptionNames(argEntries, toKebab).long.has(option.name);
	} else if (nextArg.every((t) => isShortOption(t.rawName) && t.value === void 0)) {
		text = `-${nextArg.map((t) => t.name).join("")}`;
		const { short } = createKnownOptionNames(argEntries, toKebab);
		known = options.every((t) => t.index !== token.index + 1 || short.has(t.name));
	} else return;
	return known ? void 0 : text;
}
function createKnownOptionNames(argEntries, toKebab) {
	const long = /* @__PURE__ */ new Set();
	const short = /* @__PURE__ */ new Set();
	for (let i = 0; i < argEntries.length; i++) {
		const rawArg = argEntries[i][0];
		const schema = argEntries[i][1];
		if (schema.type === "positional") continue;
		const name = toKebab || schema.toKebab ? kebabnize$1(rawArg) : rawArg;
		long.add(name);
		if (schema.type === "boolean" && schema.negatable === true) long.add(`no-${name}`);
		if (schema.short) short.add(schema.short);
	}
	return {
		long,
		short
	};
}
function acceptsSuggestedValue(schema, value) {
	if (schema.type === "number" && !isNumeric(value)) return false;
	if (schema.type === "enum" && schema.choices && !schema.choices.includes(value)) return false;
	const { parse } = schema;
	if (typeof parse !== "function") return true;
	try {
		if (!hasPureParseBrand(parse)) return schema.type === "number" || schema.type === "enum" && schema.choices !== void 0;
		parse(value);
		return true;
	} catch {
		return false;
	}
}
function hasPureParseBrand(parse) {
	return Object.hasOwn(parse, PURE_PARSE) && parse[PURE_PARSE] === true;
}
function createUnexpectedValueError(rawArg, option, schema, token) {
	const rawName = token.rawName;
	const displayName = `'${rawName}'`;
	return new ArgResolveError(`Option ${displayName} does not take a value`, option, "type", schema, {
		code: ArgsValidationErrorKeys.unexpectedValue,
		values: {
			displayName,
			name: rawArg,
			rawName,
			...token.value != null ? { actual: token.value } : {}
		}
	});
}
function createChoiceError(rawArg, option, schema, actual) {
	const choices = schema.choices ?? [];
	return new ArgResolveError(`Invalid value for ${createOptionDisplayName(option, schema)}: expected one of ${formatChoices(choices)}`, option, "type", schema, {
		code: ArgsValidationErrorKeys.invalidChoice,
		values: {
			displayName: createOptionDisplayName(option, schema),
			name: rawArg,
			expected: schema.type,
			choices: formatChoices(choices),
			choiceValues: [...choices],
			...actual != null ? { actual } : {}
		}
	});
}
function createDefaultChoiceError(rawArg, option, schema) {
	const choices = schema.choices ?? [];
	const displayName = createOptionDisplayName(option, schema);
	return new ArgResolveError(`Invalid default for ${displayName}: ${typeof schema.default === "string" ? JSON.stringify(schema.default) : String(schema.default)} is not one of ${formatChoices(choices)}`, option, "type", schema, {
		code: ArgsValidationErrorKeys.invalidDefault,
		values: {
			displayName,
			name: rawArg,
			expected: schema.type,
			choices: formatChoices(choices),
			choiceValues: [...choices],
			actual: schema.default
		}
	});
}
function createCustomParseError(error, rawArg, option, schema, value) {
	const reused = reuseValidationError(error, rawArg, option, schema, value);
	if (reused) return reused;
	const reason = getErrorReason(error);
	const displayName = createArgumentDisplayName(option, schema);
	return new ArgsValidationError(`Invalid value for ${displayName}: ${reason}`, {
		code: ArgsValidationErrorKeys.customParse,
		values: {
			displayName,
			name: rawArg,
			reason
		},
		cause: error
	});
}
function reuseValidationError(error, rawArg, option, schema, value) {
	try {
		if (isArgsValidationError$1(error)) {
			augmentValidationError(error, rawArg, option, schema, value);
			return error;
		}
	} catch {}
}
function augmentValidationError(error, rawArg, option, schema, value) {
	const values = error.values;
	const named = values.displayName != null;
	values.name ??= rawArg;
	values.displayName ??= createArgumentDisplayName(option, schema);
	if ((error.code === ArgsValidationErrorKeys.invalidType || error.code === ArgsValidationErrorKeys.invalidChoice) && values.actual == null) values.actual = value;
	if (!named) try {
		error.message = `Invalid value for ${String(values.displayName)}: ${error.message}`;
	} catch {}
}
function getErrorReason(error) {
	return error instanceof Error ? error.message : String(error);
}
function createArgumentDisplayName(option, schema) {
	return schema.type === "positional" ? `'${option}'` : createOptionDisplayName(option, schema);
}
function createOptionDisplayName(option, schema) {
	return `'--${option}'${schema.short ? ` or '-${schema.short}'` : ""}`;
}
function createConflictError(rawArg, option, schema, actualName, conflictingArg, conflictingActualName) {
	const displayName = `'${actualName}'`;
	const conflictDisplayName = `'${conflictingActualName}'`;
	return new ArgResolveError(`${displayName} conflicts with ${conflictDisplayName}`, option, "conflict", schema, {
		code: ArgsValidationErrorKeys.conflict,
		values: {
			displayName,
			name: rawArg,
			conflictDisplayName,
			conflictName: conflictingArg
		}
	});
}
function checkConflicts(args, explicit, toKebab, actualInputNames) {
	for (const rawArg in args) {
		const schema = args[rawArg];
		if (!explicit[rawArg]) continue;
		if (!schema.conflicts) continue;
		const conflicts = Array.isArray(schema.conflicts) ? schema.conflicts : [schema.conflicts];
		for (let i = 0; i < conflicts.length; i++) {
			const conflictingArg = conflicts[i];
			if (!explicit[conflictingArg]) continue;
			const arg = toKebab || schema.toKebab ? kebabnize$1(rawArg) : rawArg;
			const conflictingArgKebab = toKebab || args[conflictingArg]?.toKebab ? kebabnize$1(conflictingArg) : conflictingArg;
			return [createConflictError(rawArg, arg, schema, schema.type === "positional" ? arg : actualInputNames.get(rawArg) || `--${arg}`, conflictingArg, args[conflictingArg]?.type === "positional" ? conflictingArgKebab : actualInputNames.get(conflictingArg) || `--${conflictingArgKebab}`)];
		}
	}
	return [];
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const ANONYMOUS_COMMAND_NAME = "(anonymous)";
/**
* A no-operation function.
*/
const NOOP$1 = () => {};
const CLI_OPTIONS_DEFAULT = {
	name: void 0,
	description: void 0,
	version: void 0,
	cwd: void 0,
	usageSilent: false,
	subCommands: void 0,
	leftMargin: 2,
	middleMargin: 10,
	usageOptionType: false,
	usageOptionValue: true,
	strict: true,
	strictPositionals: false,
	helpHint: true,
	validationErrorExitCode: 1,
	renderHeader: void 0,
	renderUsage: void 0,
	renderValidationErrors: void 0,
	plugins: void 0,
	fallbackToEntry: false
};
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Command not found error resource keys.
*/
const CommandNotFoundErrorKeys = { notFound: "err:cmd:not-found" };
/**
* Command resolution error resource keys.
*
* These errors describe an ambiguity or inconsistency while choosing a command from arguments.
* They are kept separate from {@link CommandNotFoundError} so consumers can distinguish a typo
* from an input whose command interpretation is not unique.
*/
const CommandResolutionErrorKeys = {
	ambiguous: "err:cmd:ambiguous",
	inconsistentOptions: "err:cmd:inconsistent-options",
	lazySchemaMismatch: "err:cmd:lazy-schema-mismatch"
};
/**
* The resource keys of the errors of the JSON output, which are the codes of {@link JsonOutputError}.
*/
const JsonOutputErrorKeys = {
	notSupported: "err:json:not-supported",
	invalidResult: "err:json:invalid-result",
	unserializableResult: "err:json:unserializable-result"
};
/**
* Brand that marks {@link CommandNotFoundError} instances.
*
* The brand is looked up in the global symbol registry with `Symbol.for`, so it stays
* identical across bundled copies of gunshi (`gunshi`, `@gunshi/plugin`, `@gunshi/bone`)
* and across realms. It lets {@link isCommandNotFoundError} recognize errors created by
* another copy, where `instanceof` cannot match.
*/
const COMMAND_NOT_FOUND_ERROR_BRAND = Symbol.for("gunshi.CommandNotFoundError");
const COMMAND_RESOLUTION_ERROR_BRAND = Symbol.for("gunshi.CommandResolutionError");
const COMMAND_ERROR_BRAND = Symbol.for("gunshi.CommandError");
const JSON_OUTPUT_ERROR_BRAND = Symbol.for("gunshi.JsonOutputError");
/**
* Error raised when a command cannot be resolved.
*
* Each instance carries a non-enumerable brand keyed by
* `Symbol.for('gunshi.CommandNotFoundError')`, so that {@link isCommandNotFoundError}
* recognizes it even when it was created by another bundled copy of gunshi.
*/
var CommandNotFoundError = class extends Error {
	code;
	values;
	commandName;
	candidates;
	commandPath;
	/**
	* Create a command-not-found error.
	*
	* @param message - Fallback error message
	* @param options - Command-not-found metadata
	*/
	constructor(message, options) {
		super(message, { cause: options.cause });
		this.name = "CommandNotFoundError";
		this.code = options.code;
		this.values = options.values || {};
		this.commandName = options.commandName;
		this.candidates = options.candidates || [];
		this.commandPath = options.commandPath || [];
		Object.defineProperty(this, COMMAND_NOT_FOUND_ERROR_BRAND, {
			value: true,
			enumerable: false,
			writable: false,
			configurable: false
		});
	}
};
/**
* Error raised when command routing cannot produce one consistent command.
*
* The own registry brand is the cross-bundle contract, so the guard does not read `name`.
*/
var CommandResolutionError = class extends Error {
	code;
	values;
	commandPath;
	candidatePaths;
	/**
	* Create a command resolution error with structured routing metadata.
	*
	* @param message - Human-readable fallback message
	* @param options - Error code and command-routing metadata
	*/
	constructor(message, options = {}) {
		super(message, { cause: options.cause });
		this.name = "CommandResolutionError";
		this.code = options.code;
		this.values = options.values || {};
		this.commandPath = options.commandPath || [];
		this.candidatePaths = options.candidatePaths || [];
		Object.defineProperty(this, COMMAND_RESOLUTION_ERROR_BRAND, {
			value: true,
			enumerable: false,
			writable: false,
			configurable: false
		});
	}
};
/**
* Error for a failure that a command expects, such as a project that does not exist.
*
* When a command throws it from `run`, the loader of a lazy command throws it, or a plugin throws it
* from a command decorator, the global options plugin prints its message to stderr, followed by a
* `Caused by:` line for each cause, without a stack trace. It sets the exit code of the process to
* {@link CommandError.exitCode}, and `cli()` resolves with `undefined`. `onErrorCommand` is still
* called with the error, after the exit code is set, so the hook can change it.
*
* It is not printed, and `cli()` rejects with it, in these cases:
*
* - `usageSilent` is set, for the caller to report it
* - it is thrown from a hook, or while a plugin extends the command context, outside the command
*   decorators
* - the CLI runs without the global options plugin, as `gunshi/bone` does
*
* Any other error thrown from a command is not printed either, and `cli()` rejects with it.
*
* When a command that spreads `jsonArgs` is asked for JSON with `--json`, the plugin prints any error
* thrown from it as JSON, with `usageSilent` too, and `cli()` resolves.
*
* Each package of gunshi (`gunshi`, `@gunshi/plugin`, `@gunshi/definition`) bundles its own copy of
* this class, so `instanceof` does not match an error from another copy. Use
* {@link isCommandError} to tell it.
*
* @example
* ```js
* import { CommandError, define } from 'gunshi'
*
* export default define({
*   name: 'show',
*   args: { project: { type: 'positional', description: 'Project name' } },
*   run: async ctx => {
*     const project = await findProject(ctx.values.project)
*     if (!project) {
*       throw new CommandError(`Project ${ctx.values.project} not found`, { code: 'not_found' })
*     }
*     ctx.log(project.description)
*   }
* })
* ```
*/
var CommandError = class extends Error {
	/**
	* The name of the failure, for programs to read. See {@link CommandErrorOptions.code}.
	*/
	code;
	/**
	* The exit code of the process, an integer from 1 to 255.
	*/
	exitCode;
	/**
	* Create an error for a failure that a command expects.
	*
	* @param message - The message printed to the user. It may have more than one line.
	* @param options - The code, the exit code and the cause of the failure
	*/
	constructor(message, options = {}) {
		super(message, { cause: options.cause });
		this.name = "CommandError";
		this.code = options.code;
		this.exitCode = isFailureExitCode(options.exitCode) ? options.exitCode : 1;
		Object.defineProperty(this, COMMAND_ERROR_BRAND, {
			value: true,
			enumerable: false,
			writable: false,
			configurable: false
		});
	}
};
/**
* Check whether an error is a {@link CommandNotFoundError}.
*
* `instanceof` alone is not enough: `@gunshi/plugin` is bundled with its own copy of this
* class (`alwaysBundle` in its `vite.config.ts`), so an error thrown by `gunshi` is never an instance
* of the class a plugin imports. Errors from another copy are recognized through the
* `Symbol.for('gunshi.CommandNotFoundError')` brand, which does not depend on `error.name`.
*
* @param error - An unknown error
* @returns `true` if the error is a {@link CommandNotFoundError}
*/
function isCommandNotFoundError(error) {
	if (error instanceof CommandNotFoundError) return true;
	if (!isRecord(error) || !hasCommandNotFoundErrorShape(error)) return false;
	return Object.hasOwn(error, COMMAND_NOT_FOUND_ERROR_BRAND) && error[COMMAND_NOT_FOUND_ERROR_BRAND] === true;
}
/**
* Check whether an error is a {@link CommandResolutionError}.
*
* @param error - An unknown error
* @returns `true` when the error has the command-resolution brand and shape
*/
function isCommandResolutionError(error) {
	if (error instanceof CommandResolutionError) return true;
	if (!isRecord(error) || !hasCommandResolutionErrorShape(error)) return false;
	return Object.hasOwn(error, COMMAND_RESOLUTION_ERROR_BRAND) && error[COMMAND_RESOLUTION_ERROR_BRAND] === true;
}
/**
* Check whether an error is a {@link CommandError}.
*
* An error from another copy of gunshi is recognized through the `Symbol.for('gunshi.CommandError')`
* brand. It is not recognized by `error.name`, so an error of the app that is also named
* `CommandError` is not taken for one.
*
* @param error - An unknown error
* @returns `true` if the error is a {@link CommandError}
*/
function isCommandError(error) {
	if (error instanceof CommandError) return true;
	if (!isRecord(error) || !Object.hasOwn(error, COMMAND_ERROR_BRAND) || error[COMMAND_ERROR_BRAND] !== true) return false;
	return hasCommandErrorShape(error);
}
/**
* Error raised by the global options plugin for the JSON output, when a command is given `--json`.
*
* - `err:json:not-supported`: the command does not spread `jsonArgs`. It is raised before the command
*   runs, and thrown in an `AggregateError`, as the argument errors are.
* - `err:json:invalid-result`: the command finished, but did not return an object to output as JSON
* - `err:json:unserializable-result`: the command finished, but its result cannot be converted to
*   JSON, such as an object with a `BigInt`
*
* The plugin prints it as one line of JSON to stderr, and `cli()` resolves with `undefined`. For
* `err:json:not-supported`, with `renderValidationErrors: null` or `usageSilent`, nothing is printed
* and `cli()` rejects with the `AggregateError`, as it does for the argument errors.
*
* Use {@link isJsonOutputError} to tell it, since each package bundles its own copy of this class.
*/
var JsonOutputError = class extends Error {
	/**
	* The code of the error, which is also the resource key of its message.
	*/
	code;
	/**
	* Values used when localizing the message.
	*/
	values;
	/**
	* Create an error of the JSON output.
	*
	* @param message - Fallback error message
	* @param options - The code of the error, and the values of its message
	*/
	constructor(message, options) {
		super(message, { cause: options.cause });
		this.name = "JsonOutputError";
		this.code = options.code;
		this.values = options.values || {};
		Object.defineProperty(this, JSON_OUTPUT_ERROR_BRAND, {
			value: true,
			enumerable: false,
			writable: false,
			configurable: false
		});
	}
};
/**
* Check whether an error is an {@link ArgsValidationError}.
*
* Prefer this over the `args-tokens` guard of the same name. Both recognize errors from another
* bundled copy through the `Symbol.for('args-tokens.ArgsValidationError')` brand that
* `args-tokens` 0.29.0 or later sets, including subclasses such as `ArgResolveError` that
* override `name` with the argument name. This guard additionally checks that `code` and `values`
* of an error from another copy have the expected types.
*
* The guard narrows only to {@link ArgsValidationError}: across copies,
* `instanceof ArgResolveError` still fails, so do not rely on `type` or `schema` for such errors.
*
* @param error - An unknown error
* @returns `true` if the error is an {@link ArgsValidationError}
*/
function isArgsValidationError(error) {
	if (error instanceof ArgsValidationError) return true;
	if (!isRecord(error) || !hasArgsValidationErrorShape(error)) return false;
	return isArgsValidationError$1(error);
}
function isRecord(value) {
	return typeof value === "object" && value !== null;
}
function isStringArray(value) {
	return Array.isArray(value) && value.every((item) => typeof item === "string");
}
/**
* Check whether `code` is an own or inherited property that is a string or `undefined`.
*
* Constructors always assign `code`, even when the option is omitted.
*
* @param error - An error from another copy
* @returns `true` if `code` has the expected type
*/
function hasOptionalStringCode(error) {
	return "code" in error && (error.code === void 0 || typeof error.code === "string");
}
function hasCommandNotFoundErrorShape(error) {
	return hasOptionalStringCode(error) && isRecord(error.values) && typeof error.commandName === "string" && isStringArray(error.candidates) && isStringArray(error.commandPath);
}
function hasCommandResolutionErrorShape(error) {
	return hasOptionalStringCode(error) && isRecord(error.values) && isStringArray(error.commandPath) && Array.isArray(error.candidatePaths) && error.candidatePaths.every((path) => isStringArray(path));
}
function hasArgsValidationErrorShape(error) {
	return hasOptionalStringCode(error) && isRecord(error.values);
}
function hasCommandErrorShape(error) {
	return hasOptionalStringCode(error) && typeof error.message === "string" && isFailureExitCode(error.exitCode);
}
/**
* Check whether a value is an exit code of a failure: an integer from 1 to 255.
*
* @param value - The value to check
* @returns `true` if the value is an exit code of a failure
*/
function isFailureExitCode(value) {
	return Number.isInteger(value) && value >= 1 && value <= 255;
}
/**
* Check whether validation errors must stop the command before it runs: an unknown command, a command
* line that cannot be resolved, an unknown option (unless `strict` is `false`), or a positional argument
* that the command does not take, of `strictPositionals`. The global options plugin reports them before
* `--help` and `--version`, except an unknown option and a positional argument that the command does not
* take: `--help` and `--version` are answered before them, as they are before the other validation errors.
*
* @param error - An aggregate validation error
* @returns `true` if the validation error must be handled with priority
*/
function hasPriorityValidationError(error) {
	return error?.errors.some((error) => isCommandNotFoundError(error) || isCommandResolutionError(error) || isArgsValidationError(error) && (error.code === ArgsValidationErrorKeys.unknownOption || error.code === ArgsValidationErrorKeys.unexpectedPositional)) ?? false;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
function kebabnize(str) {
	if (typeof str !== "string") return str.replace(/[A-Z]/g, (match, offset) => (offset > 0 ? "-" : "") + match.toLowerCase());
	let result = "";
	let start = 0;
	for (let i = 0; i < str.length; i++) {
		const code = str.charCodeAt(i);
		if (code >= 65 && code <= 90) {
			result += `${str.slice(start, i)}${i > 0 ? "-" : ""}${String.fromCharCode(code + 32)}`;
			start = i + 1;
		}
	}
	return start === 0 ? str : result + str.slice(start);
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Check whether an argument schema is the `json` argument of `jsonArgs`, by its mark.
*
* @param schema - An argument schema
* @returns `true` if the schema has the mark of `jsonArgs`
*/
function isJsonArg(schema) {
	return typeof schema === "object" && schema !== null && schema["~gunshi.json-arg"] === true;
}
/**
* Resolve whether `--json` asks a command for JSON.
*
* A command that spreads `jsonArgs` is asked for JSON when the resolved value of its `json` is `true`:
* with `--json`, or with a short name that the command gives it, but not with `--json=false`, nor with
* `--json` after `--`. The raw tokens are read only when they are given, and only when there is no
* value to read: when the command has no `json` argument, and when the core could not resolve the
* command and left the values empty. A `json` argument without the mark belongs to the command, and
* `--json` is never taken for a request then.
*
* @param args - The arguments of the command, the global options included
* @param values - The resolved values of the arguments
* @param tokens - The raw tokens of the arguments, to find a `--json` that no argument declares
* @returns How the command is asked for JSON, or `undefined` when it is not
*/
function resolveJsonRequest(args, values, tokens) {
	const schema = Object.hasOwn(args, "json") ? args.json : void 0;
	if (schema === void 0) return tokens !== void 0 && hasJsonOption(tokens) ? "undeclared" : void 0;
	if (!isJsonArg(schema)) return;
	if (values.json !== void 0) return values.json === true ? "declared" : void 0;
	return tokens !== void 0 && hasJsonOption(tokens) ? "declared" : void 0;
}
/**
* Check whether the raw tokens have a `--json` that asks for JSON: `--json` or `--json=true`, before
* `--`. Without a declaration, a short name of `--json` is not known.
*
* @param tokens - The raw tokens of the arguments
* @returns `true` if a `--json` asks for JSON
*/
function hasJsonOption(tokens) {
	for (const token of tokens) {
		if (token.kind === "option-terminator") return false;
		if (token.kind === "option" && token.rawName === "--json" && (token.value === void 0 || token.value === "true")) return true;
	}
	return false;
}
/**
* Check if the given command is a {@link LazyCommand}.
*
* @param cmd - A command to check
* @returns `true` if the command is a {@link LazyCommand}, otherwise `false`
*
* A lazy command is identified by its `commandName` property. The property may be
* `undefined` when the lazy command has no definition name.
*/
function isLazyCommand(cmd) {
	return typeof cmd === "function" && "commandName" in cmd;
}
/**
* Resolve a lazy command to a {@link Command}.
*
* If the loader returns a command, the properties of the loaded command take precedence,
* and the properties that it does not define fall back to the definition that is given to `lazy`.
* `run` comes from the loader only, as the definition has none. A loaded command without `run` is resolved
* without it, as any command without `run`, which the CLI fails with when it runs, unless it has sub-commands.
*
* @param cmd - A {@link Commandable} or {@link LazyCommand} to resolve
* @param name - Optional name, which is used when the command has no name of its own.
* @param needRunResolving - Whether to run the loader of a lazy command. It runs on every call, as its result is not kept.
* @returns A resolved {@link Command}, which is frozen
*/
async function resolveLazyCommand(cmd, name, needRunResolving = false) {
	let command;
	if (isLazyCommand(cmd)) {
		const baseCommand = {
			name: cmd.commandName,
			description: cmd.description,
			args: cmd.args,
			examples: cmd.examples,
			internal: cmd.internal,
			aliases: cmd.aliases,
			deprecated: cmd.deprecated,
			passthrough: cmd.passthrough,
			entry: cmd.entry,
			toKebab: cmd.toKebab,
			rendering: cmd.rendering,
			subCommands: cmd.subCommands
		};
		if ("resource" in cmd && cmd.resource) baseCommand.resource = cmd.resource;
		command = Object.assign(create(), baseCommand);
		if (needRunResolving) {
			/**
			* NOTE(kazupon): the error names the command, by its `commandName` or the name that it is given with.
			* The lazy command is the loader function, so its `name` is the name of the function, such as
			* `buildLoader` of a loader in a const.
			*/
			const commandName = cmd.commandName || name || "(anonymous)";
			const loaded = await cmd();
			if (typeof loaded === "function") command.run = loaded;
			else if (typeof loaded === "object" && loaded !== null) {
				/**
				* NOTE(kazupon): the loaded command wins, and the definition that is given to `lazy` is the fallback
				* for what the loaded command does not define. A loader that returns `{ run }` keeps the whole definition,
				* like a loader that returns the runner itself. A loaded command without `run` is a command without `run`
				* (#885): the CLI fails with it where it would run, as with any other, or prints the usage of a group.
				*/
				command.run = loaded.run;
				command.name = loaded.name ?? cmd.commandName;
				command.description = loaded.description ?? cmd.description;
				command.args = loaded.args ?? cmd.args;
				command.examples = loaded.examples ?? cmd.examples;
				command.internal = loaded.internal ?? cmd.internal;
				command.aliases = loaded.aliases ?? cmd.aliases;
				command.deprecated = loaded.deprecated ?? cmd.deprecated;
				command.passthrough = loaded.passthrough ?? cmd.passthrough;
				command.entry = loaded.entry ?? cmd.entry;
				command.toKebab = loaded.toKebab ?? cmd.toKebab;
				command.rendering = loaded.rendering ?? cmd.rendering;
				command.subCommands = loaded.subCommands || cmd.subCommands;
				if ("resource" in loaded && loaded.resource) command.resource = loaded.resource;
			} else
 /**
			* NOTE(kazupon): `null` comes here too, though `typeof null` is `'object'` (#883): a loader may return it
			* for a module that is not found, and it is neither a command nor a runner, as `undefined` is not.
			*/
			throw new TypeError(`Cannot resolve command: ${commandName}`);
		}
	} else command = Object.assign(create(), cmd);
	if (command.name == null && name) command.name = name;
	/**
	* NOTE(kazupon): only the resolved command is frozen. What it holds, such as its arguments, is the
	* definition of the user, which must stay as it is.
	*/
	return Object.freeze(command);
}
/**
* Create an object with the specified prototype. A shorthand for `Object.create`.
*
* @param obj - An object to use as the prototype for the new object. If `null`, it will create an object with no prototype.
* @returns A new object with the specified prototype
*/
function create(obj = null) {
	return Object.create(obj);
}
/**
* Log a message to the console.
*
* @param args - Arguments to log
*/
function log$1(...args) {
	console.log(...args);
}
/**
* Get the sub-commands of a command as a normalized Map.
*
* An array of sub-commands is keyed by the names of the commands (`commandName` for a lazy command).
* A falsy value of an object or a Map, such as `isDev && debug`, is left out, as a sub-command that is not there.
* A lazy command gives the sub-commands of its definition. To read the ones that only its loader returns,
* resolve it first with {@link resolveLazyCommand} and `needRunResolving`.
*
* @param cmd - A command or lazy command
* @returns A Map of sub-commands, or undefined if the command has no sub-commands.
* @throws {TypeError} If a command in an array has no name, or two commands in an array have the same name.
*/
function getCommandSubCommands(cmd) {
	const subCommands = isLazyCommand(cmd) ? cmd.subCommands : typeof cmd === "object" ? cmd.subCommands : void 0;
	if (!subCommands) return;
	if (Array.isArray(subCommands)) {
		if (subCommands.length === 0) return;
		const map = /* @__PURE__ */ new Map();
		for (const sub of subCommands) {
			const name = isLazyCommand(sub) ? sub.commandName : sub?.name;
			if (typeof name !== "string" || name === "") throw new TypeError(`Sub-command name must be a non-empty string in an array of 'subCommands'`);
			if (map.has(name)) throw new TypeError(`Sub-command '${name}' is given twice in an array of 'subCommands'`);
			map.set(name, sub);
		}
		return map;
	}
	if (typeof subCommands !== "object") return;
	/**
	* NOTE(kazupon): a falsy value is a sub-command that is not there, such as `isDev ? debug : undefined` or
	* `isDev && debug`. It is left out here, where every level is read, so that the routing, the help, the hints and
	* shell completion never meet it (#1045).
	*/
	const map = /* @__PURE__ */ new Map();
	for (const [name, sub] of subCommands instanceof Map ? subCommands : Object.entries(subCommands)) if (sub) map.set(name, sub);
	return map.size > 0 ? map : void 0;
}
/**
* Deep freeze an object, making it immutable. An object that is already frozen is not walked, so that
* a cycle ends the walk, and so that what is frozen on its own keeps the objects that it holds as they are.
*
* @param obj - The object to freeze
* @param ignores - Properties to ignore during freezing
* @returns A frozen object
*/
function deepFreeze(obj, ignores = []) {
	if (obj === null || typeof obj !== "object" || Object.isFrozen(obj)) return obj;
	Object.freeze(obj);
	for (const key of Object.keys(obj)) {
		const value = obj[key];
		if (ignores.includes(key)) continue;
		if (typeof value === "object" && value !== null) deepFreeze(value, ignores);
	}
	return obj;
}
/**
* The entry for gunshi context.
* This module is exported for the purpose of testing the command.
*
* @example
* ```js
* import { createCommandContext } from 'gunshi/context'
* ```
*
* @module
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Create a command context.
*
* @param param - A {@link CommandContextParams | parameters} to create a command context.
* @returns A {@link CommandContext | command context}, which is readonly.
*/
async function createCommandContext({ args = {}, explicit = {}, values = {}, positionals = [], rest = [], passthrough = [], argv = [], tokens = [], command = {}, extensions = {}, cliOptions = {}, callMode = "entry", commandPath = [], omitted = false, validationError }) {
	/**
	* normailize the options schema and values, to avoid prototype pollution
	*/
	const _args = Object.entries(args).reduce((acc, [key, value]) => {
		acc[key] = Object.assign(create(), value);
		return acc;
	}, create());
	/**
	* setup the environment
	*/
	const env = Object.assign(create(), CLI_OPTIONS_DEFAULT, cliOptions);
	/**
	* NOTE(kazupon): the exit code of the validation errors is an exit code of a failure, as the `exitCode`
	* of a `CommandError` is: any other value is replaced with `1`.
	*/
	if (!isFailureExitCode(env.validationErrorExitCode)) env.validationErrorExitCode = 1;
	if (env.plugins) env.plugins = [...env.plugins];
	/**
	* apply Command definition's rendering option with highest priority
	*/
	if (command.rendering) {
		const { header, usage, validationErrors } = command.rendering;
		if (header !== void 0) env.renderHeader = header;
		if (usage !== void 0) env.renderUsage = usage;
		if (validationErrors !== void 0) env.renderValidationErrors = validationErrors;
	}
	/**
	* create the command context
	*/
	/**
	* NOTE(kazupon): a command that spreads `jsonArgs` and is asked for JSON prints its result as JSON, so
	* the human output of `ctx.log` is silenced, as it is with `usageSilent`. The hooks and the decorators
	* get the same context, so their `ctx.log` is silenced too. A command that does not support `--json`
	* keeps its output, and the global options plugin reports the `--json` given to it, except when the
	* plugin answers `--help` or `--version`, which it prints as JSON for such a command too. Without the
	* plugin, nothing answers them as JSON, so the output stays.
	*/
	const request = resolveJsonRequest(_args, values, tokens);
	const silent = cliOptions.usageSilent || request === "declared" || request === "undeclared" && "g:global" in extensions && ["help", "version"].some((name) => values[name] && env.globalOptions?.has(name));
	const core = Object.assign(create(), {
		name: getCommandName(command),
		description: command.description,
		omitted,
		callMode,
		commandPath,
		env,
		args: _args,
		explicit,
		values,
		positionals,
		rest,
		passthrough,
		_: [...argv],
		tokens,
		toKebab: command.toKebab,
		log: silent ? NOOP$1 : log$1,
		validationError
	});
	/**
	* extend the command context with extensions
	*/
	if (Object.keys(extensions).length > 0) {
		const ext = create(null);
		Object.defineProperty(core, "extensions", {
			value: ext,
			writable: false,
			enumerable: true,
			configurable: true
		});
		for (const [key, extension] of Object.entries(extensions)) {
			ext[key] = await extension.factory(core, command);
			if (extension.onFactory) await extension.onFactory(core, command);
		}
	}
	/**
	* NOTE(kazupon): `env.entryCommand` is not frozen, like the commands in `env.subCommands`.
	* It shares the argument schemas with the command that the user defined, which must stay mutable.
	* So do the choices and the defaults in the schemas, and the values, which `parse` may return as
	* anything: a `Buffer` cannot be frozen, and an instance of a class may change its own state. The
	* schemas and the values are frozen on their own, so that the walk stops at them.
	*/
	for (const schema of Object.values(_args)) Object.freeze(schema);
	Object.freeze(values);
	return deepFreeze(core, ["extensions", "entryCommand"]);
}
function getCommandName(cmd) {
	if (isLazyCommand(cmd)) return cmd.commandName || cmd.name || "(anonymous)";
	else if (typeof cmd === "object") return cmd.name || "(anonymous)";
	else return ANONYMOUS_COMMAND_NAME;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const NOOP_EXTENSION = () => {
	return Object.create(null);
};
/**
* Define a plugin
*
* @param options - {@linkcode PluginOptions | plugin options}
* @returns A defined plugin
*
* @since v0.27.0
*/
function plugin(options = {}) {
	const { id, name, setup, onExtension, dependencies } = options;
	if (typeof id !== "string" || id.length === 0) throw new Error("Plugin id must be a non-empty string");
	const extension = options.extension || NOOP_EXTENSION;
	const pluginFn = async (ctx) => {
		if (setup) await setup(ctx);
	};
	const props = {
		writable: false,
		enumerable: true,
		configurable: true
	};
	return Object.defineProperties(pluginFn, {
		id: {
			value: id,
			...props
		},
		...name && { name: {
			value: name,
			...props
		} },
		...dependencies && { dependencies: {
			value: dependencies,
			...props
		} },
		...extension && { extension: {
			value: {
				key: Symbol(id),
				factory: extension,
				onFactory: onExtension
			},
			...props
		} }
	});
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const ARG_PREFIX_AND_KEY_SEPARATOR = `arg:`;
const COMMON_ARGS = {
	help: {
		type: "boolean",
		short: "h",
		description: "Display this help message"
	},
	version: {
		type: "boolean",
		short: "v",
		description: "Display this version"
	}
};
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Resolve a namespaced key for built-in resources.
*
* Built-in keys are prefixed with "_:".
*
* @typeParam K - The type of the built-in key to resolve. Defaults to command built-in argument and resource keys.
*
* @param key - The built-in key to resolve.
* @returns Prefixed built-in key.
*/
function resolveBuiltInKey(key) {
	return `_:${key}`;
}
/**
* Resolve a namespaced key for argument resources.
*
* Argument keys are prefixed with "arg:".
* If the command name is provided, it will be prefixed with the command name (e.g. "cmd1:arg:foo").
*
* @typeParam A - The {@linkcode Args} type extracted from G
*
* @param key - The argument key to resolve.
* @param name - The command name.
* @returns Prefixed argument key.
*/
function resolveArgKey(key, name) {
	return `${name ? `${name}:` : ""}arg:${key}`;
}
/**
* Resolve a namespaced key for non-built-in resources.
*
* Non-built-in keys are not prefixed with any special characters. If the command name is provided, it will be prefixed with the command name (e.g. "cmd1:foo").
*
* @typeParam T - The type of the non-built-in key to resolve. Defaults to string.
*
* @param key - The non-built-in key to resolve.
* @param name - The command name.
* @returns Prefixed non-built-in key.
*/
function resolveKey(key, name) {
	return `${name ? `${name}:` : ""}${key}`;
}
/**
* Resolve command examples.
*
* @typeParam G - Type parameter extending {@linkcode GunshiParams}
*
* @param ctx - A {@linkcode CommandContext | command context}.
* @param examples - The examples to resolve, which can be a string or a {@linkcode CommandExamplesFetcher | function} that returns a string.
* @returns A resolved string of examples.
*/
async function resolveExamples$1(ctx, examples) {
	return typeof examples === "string" ? examples : typeof examples === "function" ? await examples(ctx) : "";
}
/**
* Generate a namespaced key for a plugin.
*
* @typeParam K - The type of the plugin id to generate a namespaced key for.
*
* @param id - A plugin id to generate a namespaced key.
* @returns A namespaced key for the plugin.
*/
function namespacedId(id) {
	return `g:${id}`;
}
/**
* Generate a short and long option pair for command arguments.
*
* @param schema - The {@linkcode ArgSchema | argument schema} to generate the option pair.
* @param name - The name of the argument.
* @param toKebab - Whether to convert the name to kebab-case for display in help text.
* @returns A string representing the short and long option pair.
*/
function makeShortLongOptionPair(schema, name, toKebab) {
	let key = `--${resolveDisplayName(name, schema, toKebab)}`;
	if (schema.short) key = `-${schema.short}, ${key}`;
	return key;
}
/**
* Compose the description of the negated form of a negatable option.
*
* The `NEGATABLE` built-in resource places the option with `{$option}`, so that a language can put it
* where it reads naturally, as `Negate --force` and `--force を打ち消す` do. A resource without the
* placeholder, such as one that an app gives to the i18n plugin for its own locale, is read as a
* prefix of the option, as before.
*
* @param text - The `NEGATABLE` built-in resource, formatted with `{ option }`.
* @param option - The option that the negated form negates, as rendered (`-f, --force`).
* @returns The description of the negated form.
*/
function composeNegatableDescription(text, option) {
	return text.includes(option) ? text : `${text} ${option}`.trim();
}
/**
* Resolve the name that an argument is parsed and rendered under.
*
* @param name - The key of the argument.
* @param schema - The {@linkcode ArgSchema | argument schema}.
* @param toKebab - Whether to convert the name to kebab-case.
* @returns The name of the argument, kebab-cased when `toKebab` asks for it.
*/
function resolveDisplayName(name, schema, toKebab) {
	return toKebab || schema.toKebab ? kebabnize(name) : name;
}
/**
* Collect the names that the arguments are parsed and rendered under.
*
* A positional argument is left out: it is never spelled as an option, so it cannot take the name of
* one. A `hidden` argument is counted, because it still owns the name that it parses.
*
* @param args - The {@linkcode Args | arguments} of a command, global options included.
* @param toKebab - Whether the command converts its names to kebab-case.
* @returns The set of names.
*/
function resolveOptionNames(args, toKebab) {
	const names = /* @__PURE__ */ new Set();
	for (const [name, schema] of Object.entries(args)) if (schema.type !== "positional") names.add(resolveDisplayName(name, schema, toKebab));
	return names;
}
/**
* The key of the registry in which the core of gunshi keeps the command contexts whose command has no
* `run`: the same registered symbol as the one of the core, which marks the context.
*/
const WITHOUT_RUN$1 = Symbol.for("gunshi.withoutRun");
/**
* Check if the command of a run has no `run`, by the mark that the core of gunshi puts on its context.
*
* NOTE(kazupon): the plugins cannot tell it from the context, nor from the runner that they decorate,
* which the core always wraps, so the core marks the context, once the command is loaded, a lazy one
* included. The mark is kept in a registry under a registered symbol, since `gunshi` and the plugins
* bundle their own copies. The global options plugin prints the usage of a group without `run` by the
* mark, and tells it in the help as JSON, and the usage renderer plugin does not list such a group as its
* default command. The core keeps its own key and its writer out of the public API, as only the plugins
* read the mark, and the tests pin this reader to the mark of the core.
*
* @param ctx - The command context of the run
* @returns `true` if the core marked the context as the one of a command without `run`
*/
function isWithoutRun(ctx) {
	return globalThis[WITHOUT_RUN$1]?.has(ctx) === true;
}
/**
* The key of the registry in which the core of gunshi keeps the command contexts whose command passes the
* arguments that it does not take on to another program, with its `passthrough`: the same registered symbol as
* the one of the core, which marks the context.
*/
const PASSTHROUGH$1 = Symbol.for("gunshi.passthrough");
/**
* Get the `passthrough` of the command of a run, by the mark that the core of gunshi puts on its context.
*
* NOTE(kazupon): the context has the arguments that the command passes on, in `ctx.passthrough`, and not whether
* it passes them on, which the plugins tell even when there are none, such as in the help. So the core marks the
* context, once the command is loaded, a lazy one included. As for `isWithoutRun`, the core keeps its own key and
* its writer out of the public API, and the tests pin this reader to the mark of the core.
*
* @param ctx - The command context of the run
* @returns The `passthrough` of the command, `true` or the text that tells what the arguments are, or `undefined`
*   for a command without it
*/
function getPassthrough(ctx) {
	return globalThis[PASSTHROUGH$1]?.get(ctx);
}
/**
* Order the options of a command as the help lists them: the options of the command first, and the global
* options in effect after them, each in the order in which they are merged.
*
* NOTE(kazupon): the reader looks for the options of the command, and the global options, such as `--help`
* and `--version`, are the same for every command. The help for humans and the help as JSON both list the
* options in this order, so that they agree. Only the options of the help are ordered this way: the
* arguments are parsed as `resolveCommandArgs` merges them, the global options first, and the positional
* arguments are listed in that order, the order in which they are bound. An argument of the command that
* replaces a global option is not in effect as a global option, so it is listed with the options of the
* command.
*
* @typeParam T - The type of the value of an option, such as its schema
* @param args - The options, as pairs of a name and a value, in the order in which they are merged
* @param globalOptions - The global options in effect, as `ctx.env.globalOptions` has them
* @returns The options, the global options in effect last
*/
function orderGlobalOptionsLast(args, globalOptions) {
	if (!globalOptions || globalOptions.size === 0) return [...args];
	return [...args.filter(([name]) => !globalOptions.has(name)), ...args.filter(([name]) => globalOptions.has(name))];
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Built-in resource keys for `en-US` locale.
*/
const DefaultResource = {
	COMMAND: "COMMAND",
	COMMANDS: "COMMANDS",
	SUBCOMMAND: "SUBCOMMAND",
	USAGE: "USAGE",
	ARGUMENTS: "ARGUMENTS",
	OPTIONS: "OPTIONS",
	EXAMPLES: "EXAMPLES",
	FORMORE: "For more info, run any command with the `--help` flag",
	NEGATABLE: "Negate {$option}",
	DEFAULT: "default",
	CHOICES: "choices",
	CAUSEDBY: "Caused by",
	DEPRECATED: "{$name} is deprecated.",
	help: "Display this help message",
	version: "Display this version",
	json: "Output the result as JSON",
	"json:invalid-arguments": "{$count} arguments are invalid",
	"json:next:help": "See the arguments of the command",
	"json:next:help-placeholder": "Replace <COMMAND> with how you ran this CLI, to see the arguments of the command",
	"err:arg:required-option": "Option {$displayName} is required",
	"err:arg:required-positional": "Positional argument {$displayName} is required",
	"err:arg:invalid-type": "Invalid value for {$displayName}: expected {$expected}",
	"err:arg:invalid-choice": "Invalid value for {$displayName}: expected one of {$choices}",
	"err:arg:custom-parse": "Invalid value for {$displayName}: {$reason}",
	"err:arg:unknown-option": "Unknown option: {$rawName}",
	"err:arg:unexpected-value": "Option {$displayName} does not take a value",
	"err:arg:missing-value": "Option {$displayName} requires a value",
	"err:arg:missing-value:hint": "(to pass '{$next}' as its value, write '{$suggestion}')",
	"err:arg:conflict": "{$displayName} conflicts with {$conflictDisplayName}",
	"err:arg:invalid-default": "Invalid default for {$displayName}: {$actual} is not one of {$choices}",
	"err:arg:unexpected-positional": "Unexpected positional argument: {$rawName}",
	"err:arg:too-small": "Invalid value for {$displayName}: expected {$expected} >= {$min}, got {$actual}",
	"err:arg:too-large": "Invalid value for {$displayName}: expected {$expected} <= {$max}, got {$actual}",
	"err:arg:too-short": "Invalid value for {$displayName}: expected at least {$minLength} characters",
	"err:arg:too-long": "Invalid value for {$displayName}: expected at most {$maxLength} characters",
	"err:arg:pattern-mismatch": "Invalid value for {$displayName}: expected to match {$pattern}",
	"err:cmd:not-found": "Command not found: {$commandName}",
	"err:cmd:ambiguous": "The command is ambiguous. Move options after the command name: {$candidatePaths}",
	"err:cmd:inconsistent-options": "The options do not identify a consistent command. Move options after the command name.",
	"err:cmd:lazy-schema-mismatch": "The lazy command definition does not match its loaded options. Declare leading options in the lazy definition or move options after the command name: {$commandPath}",
	"err:json:not-supported": "This command does not support --json",
	"err:json:invalid-result": "The command finished, but did not return an object to output as JSON. A plugin that decorates the command may have dropped its result",
	"err:json:unserializable-result": "The command finished, but its result cannot be converted to JSON: {$message}",
	"err:suggestion:did-you-mean": "Did you mean {$name}?"
};
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Create a localizable function for a command.
*
* This function will resolve the translation key based on the command context and the provided translation function.
*
* @typeParam A - The {@linkcode Args} type extracted from Gunshi command.
* @typeParam C - Additional context type for command localization.
* @typeParam E - Extended resource keys type.
*
* @param ctx - Command context
* @param cmd - Command
* @param translate - Translation function
* @returns Localizable function
*/
function localizable(ctx, cmd, translate) {
	async function localize(key, values) {
		if (translate) return translate(key, values);
		/**
		* NOTE(kazupon): a key that starts with `_:` or `err:` is a built-in key or the key of an error only
		* when the built-in resources have it. The keys of the resources of a command start with its name, so
		* those of a command named `_` or `err`, such as `_:description`, start as these keys do, and are read
		* below as the keys of the command.
		*/
		if (key.startsWith("_:")) {
			const resKey = key.slice(2);
			if (Object.hasOwn(DefaultResource, resKey)) return resolveAndFormatResource(resKey, key, values);
		}
		if (key.startsWith("err:") && Object.hasOwn(DefaultResource, key)) return resolveAndFormatResource(key, key, values);
		const namaspacedArgKey = resolveKey(ARG_PREFIX_AND_KEY_SEPARATOR, ctx.name);
		if (key.startsWith(namaspacedArgKey)) {
			const argKey = key.slice(namaspacedArgKey.length);
			/**
			* NOTE(kazupon): an argument describes itself, whatever it is called. `no-` is stripped only
			* to reach the option that a negated form negates, and only when there is no argument under
			* the name as written: `no-emoji` may be an argument of its own, and it then has nothing to do
			* with `emoji`.
			*/
			const ownSchema = ctx.args[argKey];
			if (ownSchema) return ownSchema.description || "";
			if (argKey.startsWith("no-")) {
				const negatedKey = argKey.slice(3);
				const schema = ctx.args[negatedKey];
				if (schema && schema.type === "boolean" && schema.negatable) {
					const option = makeShortLongOptionPair(schema, negatedKey, ctx.toKebab);
					return composeNegatableDescription(formatResource(DefaultResource["NEGATABLE"], { option }) || "", option);
				}
			}
			return argKey;
		}
		if (key === resolveKey("description", ctx.name) || key === resolveKey("passthrough", ctx.name)) return "";
		else if (key === resolveKey("examples", ctx.name)) return await resolveExamples$1(ctx, cmd.examples);
		else return key;
	}
	return localize;
}
function resolveAndFormatResource(resourceKey, fallbackKey, values) {
	return formatResource(DefaultResource[resourceKey], values) || fallbackKey;
}
/**
* Format a resource message by replacing placeholder values.
*
* @param resource - Resource message template
* @param values - Placeholder values
* @returns Formatted resource message
*/
function formatResource(resource, values = Object.create(null)) {
	return resource?.replaceAll(/\{\$(\w+)\}/g, (_, name) => {
		return values[name] == null ? "" : String(values[name]);
	});
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const i18nPluginId$1 = namespacedId("i18n");
const missingValueHintKey = "err:arg:missing-value:hint";
/**
* Localize the message of a validation error, as gunshi shows it to the user: with the i18n plugin when
* it is installed, and otherwise the message of the error.
*
* NOTE(kazupon): the renderer plugin renders the validation errors for humans, and the global options
* plugin prints them as JSON with `--json`. Both take the messages from here, so that a message is the
* same in both.
*
* @param ctx - A {@link CommandContext | command context}
* @param error - A validation error: an {@link ArgsValidationError}, a command-not-found error, or a
* command-resolution error
* @returns The localized message
*/
async function localizeValidationError(ctx, error) {
	if (isCommandNotFoundError(error) && error.code) {
		const message = await localize(ctx, error.code, error.values);
		if (message && message !== error.code) return message;
	}
	if (isCommandResolutionError(error) && error.code) {
		const message = await localize(ctx, error.code, error.values);
		if (message && message !== error.code) return message;
	}
	if (isArgsValidationError(error) && error.code) {
		const values = await resolveValidationValues(ctx, error);
		const message = await localize(ctx, error.code, values);
		if (message && message !== error.code) {
			const hint = await localizeHint(ctx, error, values);
			return hint ? `${message} ${hint}` : message;
		}
	}
	return error.message;
}
/**
* Localize a text of the built-in resources: with the i18n plugin when it is installed and knows the key,
* and otherwise the English one.
*
* @param ctx - A {@link CommandContext | command context}
* @param key - The key of the text: `_:<key>` for a text that is not an error, and the key itself for an
* error, such as `err:json:not-supported`
* @param values - The values of the placeholders of the text
* @returns The localized text, or the key when no resource has it
*/
async function localizeBuiltinResource(ctx, key, values) {
	const message = await localize(ctx, key, values);
	if (message && message !== key) return message;
	const resourceKey = key.startsWith("_:") ? key.slice(2) : key;
	return formatResource(DefaultResource[resourceKey], values) || key;
}
/**
* Localize the hint that args-tokens adds to the message of an error.
*
* A translation replaces the whole message, hint included, so the hint is translated by a key of
* its own and follows the translated error. args-tokens gives one today: for an option given without
* a value, when the argument after it may be the value, the long form with `=` (`--port=-5` for
* `--port -5`), in `values.next` and `values.suggestion`.
*
* @param ctx - A {@link CommandContext | command context}
* @param error - An args validation error
* @param values - The values of the error, as given to its translation
* @returns The localized hint, or `undefined` when the error has none.
*/
async function localizeHint(ctx, error, values) {
	if (error.code !== ArgsValidationErrorKeys.missingValue || typeof values.next !== "string" || typeof values.suggestion !== "string") return;
	const hint = await localize(ctx, missingValueHintKey, values);
	return hint && hint !== missingValueHintKey ? hint : void 0;
}
async function resolveValidationValues(ctx, error) {
	if (error.code !== ArgsValidationErrorKeys.customParse) return error.values;
	const { reasonKey, reasonValues } = error.values;
	if (typeof reasonKey !== "string") return error.values;
	const key = resolveKey(reasonKey, ctx.name);
	const localizedReason = await localize(ctx, key, toRecord(reasonValues));
	if (!localizedReason || localizedReason === key) return error.values;
	return {
		...error.values,
		reason: localizedReason
	};
}
async function localize(ctx, key, values) {
	const i18n = ctx.extensions?.[i18nPluginId$1];
	if (i18n?.translate) return i18n.translate(key, values);
	return key;
}
function toRecord(value) {
	return value != null && typeof value === "object" ? value : Object.create(null);
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* The key of the registry in which the core of gunshi keeps the deprecated commands on the path of a run, by its
* command context: the same registered symbol as the one of the core, which marks the context.
*/
const DEPRECATED_COMMANDS$1 = Symbol.for("gunshi.deprecatedCommands");
/**
* The key of the built-in resource of the sentence that tells that a command or an argument is deprecated.
*/
const DEPRECATED = resolveBuiltInKey("DEPRECATED");
/**
* Get the deprecated commands on the path of a run, root first, by the mark that the core of gunshi puts on its
* context.
*
* NOTE(kazupon): the context has the command that runs, and not the commands above it, such as the old name of a
* renamed group, so the core, which walks the path, marks the context. The global options plugin warns of them,
* and says so in the help as JSON, and the usage renderer plugin says so in the help. As for `isWithoutRun`, the
* core keeps its own key and its writer out of the public API, and the tests pin this reader to the mark of the
* core.
*
* @param ctx - The command context of the run
* @returns The deprecated commands on the path, or an empty array
*/
function getDeprecatedCommands(ctx) {
	return globalThis[DEPRECATED_COMMANDS$1]?.get(ctx) ?? [];
}
/**
* Check whether the `deprecated` of a command or an argument marks it as deprecated.
*
* @param deprecated - The `deprecated` of a command or an argument
* @returns `true` for `true` or a text
*/
function isDeprecated$1(deprecated) {
	return deprecated === true || typeof deprecated === "string";
}
/**
* Render the sentence that tells that a command or an argument is deprecated: the `DEPRECATED` resource with its
* name, followed by the text of its `deprecated`, which tells what to use instead.
*
* @param ctx - A {@link CommandContext | command context}, whose i18n plugin translates the resource
* @param name - The name of the command or the argument, as the user writes it: `push`, `--format`
* @param deprecated - The `deprecated` of the command or the argument
* @returns The sentence: `push is deprecated. Use deploy.`
*/
async function renderDeprecation(ctx, name, deprecated) {
	const sentence = await localizeBuiltinResource(ctx, DEPRECATED, { name });
	return typeof deprecated === "string" && deprecated.trim() !== "" ? `${sentence} ${deprecated}` : sentence;
}
/**
* Render the sentences that tell that the commands on the path of a run are deprecated, root first, one for each:
* `push is deprecated. Use deploy.`, and `old-remote is deprecated. Use remote.` for a command under the old name
* of a renamed group.
*
* @param ctx - The {@link CommandContext | command context} of the run
* @returns The sentences, or an empty array
*/
async function renderDeprecatedCommands(ctx) {
	const sentences = [];
	for (const { commandPath, deprecated } of getDeprecatedCommands(ctx)) sentences.push(await renderDeprecation(ctx, commandPath.join(" "), deprecated));
	return sentences;
}
/**
* Render the sentences that tell that the arguments that the user gave are deprecated, in the order of the
* arguments: `--format is deprecated. Use --output.` for an option, and `<target> is deprecated.` for a positional
* argument. An argument that only has its default value was not given, and is left out.
*
* @param ctx - The {@link CommandContext | command context} of the run
* @returns The sentences, or an empty array
*/
async function renderDeprecatedArgs(ctx) {
	const sentences = [];
	for (const [key, schema] of Object.entries(ctx.args)) {
		if (!isDeprecated$1(schema.deprecated) || ctx.explicit[key] !== true) continue;
		const name = schema.type === "positional" ? `<${key}>` : `--${resolveDisplayName(key, schema, ctx.toKebab)}`;
		sentences.push(await renderDeprecation(ctx, name, schema.deprecated));
	}
	return sentences;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* The unique identifier for the global options plugin.
*/
const pluginId$1 = namespacedId("global");
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* The reasons that are not derived from the codes by the rule: they would read as something else.
*/
const RENAMED_REASONS = /* @__PURE__ */ new Map([
	[ArgsValidationErrorKeys.conflict, "conflicting_options"],
	[CommandNotFoundErrorKeys.notFound, "unknown_command"],
	[CommandResolutionErrorKeys.ambiguous, "ambiguous_command"],
	[JsonOutputErrorKeys.notSupported, "json_not_supported"]
]);
/**
* Convert the code of an error of gunshi to the `reason` of a JSON error: without the prefix, in
* snake_case, such as `required_option` for `err:arg:required-option`. So the reasons are a contract
* apart from the keys of the resources.
*
* @param code - The code of the error
* @returns The reason
*/
function toReason(code) {
	return RENAMED_REASONS.get(code) ?? code.replace(/^err:[^:]+:/, "").replaceAll("-", "_");
}
/**
* Create the JSON error of the validation errors: the argument errors, an unknown command, and a command
* that cannot be resolved. They stop the command before it runs.
*
* @param ctx - The command context
* @param error - The aggregate error of the validation errors
* @returns The JSON error
*/
async function createValidationFailure(ctx, error) {
	const errors = error.errors;
	const issues = [];
	for (const err of errors) issues.push(await createIssue(ctx, err));
	const [single] = issues.length === 1 ? issues : [];
	const next = await createNext(ctx, resolveCommandPath(ctx, errors));
	return {
		status: "action_required",
		reason: single ? single.reason : "invalid_arguments",
		message: single ? single.message : await localizeBuiltinResource(ctx, resolveBuiltInKey("json:invalid-arguments"), { count: issues.length }),
		...next ? { next } : {},
		data: { issues }
	};
}
/**
* Render the lines that follow the validation errors for humans: the command that shows the help of the
* command nearest to what the user wrote, with what it is for, which `next` of the JSON error has too.
* They start with an empty line, which parts them from the errors.
*
* @param ctx - The command context
* @param error - The aggregate error of the validation errors
* @returns The lines, or `undefined` when `--help` does not show the help of the command
*/
async function renderHelpHint(ctx, error) {
	const next = await createNext(ctx, resolveCommandPath(ctx, error.errors));
	if (next === void 0) return;
	const [{ command, when }] = next;
	return [
		"",
		`${when}:`,
		`  ${command}`
	].join("\n");
}
/**
* Create the JSON error of `--json` given to a command that does not spread `jsonArgs`.
*
* @param ctx - The command context
* @returns The JSON error
*/
async function createNotSupportedFailure(ctx) {
	const next = await createNext(ctx, ctx.commandPath);
	return {
		status: "action_required",
		reason: toReason(JsonOutputErrorKeys.notSupported),
		message: await localizeBuiltinResource(ctx, JsonOutputErrorKeys.notSupported),
		...next ? { next } : {}
	};
}
/**
* Create the JSON error of a result that cannot be printed as JSON.
*
* @param ctx - The command context
* @param code - The code of the error
* @param values - The values of the message
* @returns The JSON error
*/
async function createResultFailure(ctx, code, values) {
	return {
		status: "error",
		reason: toReason(code),
		message: await localizeBuiltinResource(ctx, code, values)
	};
}
/**
* Create the JSON error of an error that the command threw. The `code` of a `CommandError` is its
* reason, as it is: it is a contract of the app. Any other error is `command_failed`, even with a
* `code`, such as `ENOENT`, that the app does not promise.
*
* @param error - The thrown error
* @returns The JSON error
*/
function createRunFailure(error) {
	const causes = collectCauses(error);
	let message;
	try {
		message = messageOf(error);
	} catch {
		message = Object.prototype.toString.call(error);
	}
	return {
		status: "error",
		reason: (isCommandError(error) ? error.code : void 0) ?? "command_failed",
		message,
		...causes.length > 0 ? { data: { causes } } : {}
	};
}
/**
* Collect the messages of the causes of an error, from the outermost.
*
* A cause may be any value: a value without a message, such as a string, is converted to a string. A
* cause may point back to an error in the chain, and may have a getter that throws: the chain ends
* there.
*
* @param error - The error
* @returns The messages of the causes
*/
function collectCauses(error) {
	const causes = [];
	const seen = /* @__PURE__ */ new Set([error]);
	let cause;
	try {
		cause = typeof error === "object" && error !== null ? error.cause : void 0;
	} catch {
		return causes;
	}
	while (cause != null && !seen.has(cause)) {
		seen.add(cause);
		try {
			causes.push(messageOf(cause));
			cause = typeof cause === "object" ? cause.cause : void 0;
		} catch {
			break;
		}
	}
	return causes;
}
/**
* Get the message of an error, or of a cause, which may be any value. A value without a message, such as
* a string, is converted to a string.
*
* @param value - The error or the cause
* @returns The message
* @throws {unknown} The error of a getter of `message` that throws
*/
function messageOf(value) {
	const message = value?.message;
	if (typeof message === "string" && message !== "") return message;
	try {
		return String(value);
	} catch {
		return Object.prototype.toString.call(value);
	}
}
async function createIssue(ctx, error) {
	const field = resolveField(ctx, error);
	const reason = resolveReason(error);
	const message = await localizeValidationError(ctx, error);
	return field === void 0 ? {
		reason,
		message
	} : {
		field,
		reason,
		message
	};
}
function resolveReason(error) {
	if (isCommandNotFoundError(error)) return toReason(error.code ?? CommandNotFoundErrorKeys.notFound);
	const code = error.code;
	return typeof code === "string" ? toReason(code) : "invalid_arguments";
}
/**
* Resolve how the user wrote the argument of an error on the command line: the long form of an option,
* the name of a positional argument, an unknown option and a positional argument that the command does not
* take as they are typed, and an unknown command as it is typed. So an agent can use it as it is.
*
* @param ctx - The command context
* @param error - A validation error
* @returns The field, or `undefined` for an error that no argument caused
*/
function resolveField(ctx, error) {
	if (isCommandNotFoundError(error)) return error.commandName;
	if (!isArgsValidationError(error)) return;
	const { name, rawName } = error.values;
	if (error.code === ArgsValidationErrorKeys.unknownOption || error.code === ArgsValidationErrorKeys.unexpectedPositional) return typeof rawName === "string" ? rawName : void 0;
	if (typeof name !== "string" || !Object.hasOwn(ctx.args, name)) return;
	const schema = ctx.args[name];
	return schema.type === "positional" ? name : `--${resolveDisplayName(name, schema, ctx.toKebab)}`;
}
/**
* Resolve the path of the command whose help `next` points to: the command that is nearest to what the
* user wrote. For an unknown command, and for a command that cannot be resolved, it is the command
* under which the resolution failed.
*
* @param ctx - The command context
* @param errors - The validation errors
* @returns The command path
*/
function resolveCommandPath(ctx, errors) {
	for (const error of errors) if (isCommandNotFoundError(error) || isCommandResolutionError(error)) return error.commandPath;
	return ctx.commandPath;
}
/**
* Check whether `--help` shows the help of the command of the context.
*
* NOTE(kazupon): a command may declare a `help` argument of its own, which wins over the global one, and
* then `--help` is an argument of the command. Without a usage renderer, `--help` prints nothing. Either
* way, the help is not a way to fix the input. For an unknown command, the context is the one of its
* parent, whose help is pointed to.
*
* @param ctx - The command context
* @returns `true` when the global `--help` is in effect for the command, and the CLI renders a usage
*/
function hasHelp(ctx) {
	return ctx.env.globalOptions?.has("help") === true && ctx.env.renderUsage != null;
}
/**
* Create the `next` of a JSON error: the help of a command. Without the name of the CLI, the command
* line has `<COMMAND>` for its name, and `when` tells to replace it, since the agent knows how it ran
* the CLI.
*
* @param ctx - The command context
* @param commandPath - The path of the command
* @returns The `next`, or `undefined` when `--help` does not show the help of the command
*/
async function createNext(ctx, commandPath) {
	if (!hasHelp(ctx)) return;
	const name = ctx.env.name;
	const argv = [
		name || "<COMMAND>",
		...commandPath,
		"--help"
	];
	const when = await localizeBuiltinResource(ctx, resolveBuiltInKey(name ? "json:next:help" : "json:next:help-placeholder"));
	return [{
		command: argv.join(" "),
		argv,
		when
	}];
}
/**
* The id of the usage renderer plugin. The help as JSON takes the descriptions and the sub-commands
* from its extension, so that they are the ones of the help, translated by the i18n plugin.
*/
const RENDERER = namespacedId("renderer");
/**
* Create the help as JSON: the command, its sub-commands, its positional arguments, and its options,
* from the metadata that the help is rendered from. A hidden or deprecated argument and an internal or
* deprecated command are left out, as the help leaves them out.
*
* @param ctx - The command context
* @returns The help as JSON
*/
async function createHelpDocument(ctx) {
	const renderer = ctx.extensions?.[RENDERER];
	const describe = async (key, fallback) => (renderer ? await renderer.text(key) : "") || fallback || null;
	const options = [];
	const positionals = [];
	const entries = Object.entries(ctx.args);
	const args = [...entries.filter(([, schema]) => schema.type === "positional"), ...orderGlobalOptionsLast(entries.filter(([, schema]) => schema.type !== "positional"), ctx.env.globalOptions)];
	for (const [key, schema] of args) {
		if (schema.hidden || isDeprecated$1(schema.deprecated)) continue;
		const description = await describe(resolveArgKey(key, ctx.name), schema.description);
		if (schema.type === "positional") {
			positionals.push({
				name: key,
				description,
				required: isRequiredPositional(schema),
				multiple: schema.multiple === true
			});
			continue;
		}
		const name = resolveDisplayName(key, schema, ctx.toKebab);
		options.push({
			name: `--${name}`,
			short: schema.short ? `-${schema.short}` : null,
			description,
			type: schema.type,
			value: schema.type === "boolean" ? null : `<${name}>`,
			required: schema.required === true,
			multiple: schema.multiple === true,
			default: isJsonValue(schema.default) ? schema.default : null,
			choices: schema.type === "enum" && Array.isArray(schema.choices) ? [...schema.choices] : null,
			negatable: schema.type === "boolean" && schema.negatable === true,
			global: ctx.env.globalOptions?.has(key) === true
		});
	}
	const commands = [];
	if (ctx.omitted && renderer) for (const cmd of await renderer.loadCommands()) {
		if (cmd.entry || !cmd.name) continue;
		commands.push({
			name: cmd.name,
			description: await renderer.localizeCommandDescription(cmd) || null
		});
	}
	/**
	* NOTE(kazupon): the core marks the context of a command with `passthrough`, with its `passthrough`, as the
	* context has the arguments that it passes on, and not whether it passes them on. The description is the one
	* of the help: a translation of the key `passthrough` of the command first, as for its description, and then
	* the text of `passthrough`.
	*/
	const passthrough = getPassthrough(ctx);
	const argv = [ctx.env.name || "<COMMAND>", ...ctx.commandPath];
	return { help: {
		command: argv.join(" "),
		argv,
		description: await describe(resolveKey("description", ctx.name), ctx.description),
		deprecated: (await renderDeprecatedCommands(ctx)).join("\n") || null,
		/**
		* NOTE(kazupon): the help for humans tells it by listing the command first among its sub-commands,
		* as `[app]`, only when it has `run` (#866), and the document lists the sub-commands only. It is
		* told by the mark of the core, which makes a command with sub-commands and no `run` print its usage
		* when it runs: the mark is set for the command that was loaded, a lazy one included.
		*/
		runnable: !isWithoutRun(ctx),
		commands,
		arguments: positionals,
		passthrough: passthrough === void 0 ? null : { description: await describe(resolveKey("passthrough", ctx.name), typeof passthrough === "string" && passthrough.trim() !== "" ? passthrough : void 0) },
		options,
		json: isJsonArg(ctx.args.json)
	} };
}
/**
* Check whether a positional argument must be given, as the help shows it: an argument that takes many
* values must be given only with `required: true`, and an argument that takes one value must be given,
* unless the schema says otherwise or it has a default.
*
* @param schema - The schema of the positional argument
* @returns `true` when the argument must be given
*/
function isRequiredPositional(schema) {
	if (schema.multiple) return schema.required === true;
	if (schema.required === true || schema.required === false) return schema.required;
	return schema.default == null;
}
/**
* Check whether a value can be written in JSON as it is.
*
* @param value - The value
* @returns `true` when the value is written in JSON
*/
function isJsonValue(value) {
	if (value === void 0) return false;
	try {
		return JSON.stringify(value) !== void 0;
	} catch {
		return false;
	}
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Print the version of the application.
*
* @param ctx - The command context
* @param write - The function to print with
* @returns The version of the application, or `unknown` if the version is not specified
*/
function writeVersion(ctx, write) {
	const version = ctx.env.version || "unknown";
	write(version);
	return version;
}
/**
* Print the usage of the application, with the header as its title.
*
* NOTE(kazupon): the header is the title of the usage, so it comes with the usage, wherever the usage is
* shown: for `--help`, and when a command that takes `--help` itself shows it. It is not shown before a
* command runs, where it would come before what the command prints, such as JSON.
*
* @param ctx - The command context
* @param write - The function to print with
* @returns The header and the usage of the application, or `undefined` if `renderUsage` is `null` or renders nothing
*/
async function writeUsage(ctx, write) {
	if (ctx.env.renderUsage == null) return;
	const usage = await ctx.env.renderUsage(ctx);
	if (!usage) return;
	const header = ctx.env.renderHeader == null ? void 0 : await ctx.env.renderHeader(ctx);
	if (header) {
		write(header);
		write();
	}
	write(usage);
	return header ? [header, usage].join("\n") : usage;
}
/**
* The indent of a JSON document on stdout: 2 spaces on a terminal, and one line otherwise, as the result
* of a command is printed.
*
* @returns The indent for `JSON.stringify`
*/
function indentOf() {
	return (globalThis.process?.stdout)?.isTTY === true ? 2 : void 0;
}
/**
* Print the version of the application as JSON: `{"version":"1.2.3"}`, and `null` when the version is not
* specified.
*
* @param ctx - The command context
* @param write - The function to print with
* @returns The JSON that is printed
*/
function writeVersionJson(ctx, write) {
	const json = JSON.stringify({ version: ctx.env.version || null }, null, indentOf());
	write(json);
	return json;
}
/**
* Print the help of the command as JSON (see {@linkcode createHelpDocument}). As with the help, nothing is
* printed when the CLI renders no usage.
*
* @param ctx - The command context
* @param write - The function to print with
* @returns The JSON that is printed, or `undefined` if `renderUsage` is `null`
*/
async function writeUsageJson(ctx, write) {
	if (ctx.env.renderUsage == null) return;
	const json = JSON.stringify(await createHelpDocument(ctx), null, indentOf());
	write(json);
	return json;
}
/**
* Extends the command context for global options plugin.
*
* @param ctx - The {@linkcode CommandContextCore | command context} core
* @returns An {@linkcode GlobalExtension} of global options plugin
*/
function extension(ctx) {
	return {
		showVersion: () => writeVersion(ctx, ctx.log),
		showHeader: async () => {
			let header;
			if (ctx.env.renderHeader != null) {
				header = await ctx.env.renderHeader(ctx);
				if (header) {
					ctx.log(header);
					ctx.log();
				}
			}
			return header;
		},
		showUsage: async () => await writeUsage(ctx, ctx.log),
		showValidationErrors: async (error) => {
			if (ctx.env.renderValidationErrors === null) return;
			if (ctx.env.renderValidationErrors !== void 0) {
				const message = await ctx.env.renderValidationErrors(ctx, error);
				/**
				* NOTE(kazupon): the validation errors are diagnostics, not the output of the command, so they
				* go to stderr, as the other CLI libraries do. stdout stays for what a command prints, such as JSON.
				*/
				if (message && !ctx.env.usageSilent) console.error(message);
				return message;
			}
		}
	};
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* The id of the i18n plugin, which translates the heading of the causes of a {@linkcode CommandError}.
*/
const I18n = namespacedId("i18n");
/**
* The key of the built-in resource for the heading of the causes of a {@linkcode CommandError}.
*/
const CAUSED_BY = resolveBuiltInKey("CAUSEDBY");
/**
* The key of the registry in which the core keeps, for the command context of each run, the set of the
* errors that have been reported to the user. An error in the set tells `cli()` to end without
* rejecting. The errors are frozen with the command context, so they are not marked themselves. The key
* is a registered symbol, since `gunshi` and the plugins bundle their own copies.
*/
const REPORTED$1 = Symbol.for("gunshi.reported");
const NOOP = () => {};
/**
* Mark an error as reported to the user, in the set that the core keeps for the run of the context.
*
* @param ctx - The command context of the run
* @param error - The error that has been reported
* @returns `true` if the error is marked, `false` if the core keeps no set for the run
*/
function markReported(ctx, error) {
	const reported = globalThis[REPORTED$1]?.get(ctx);
	if (reported === void 0) return false;
	reported.add(error);
	return true;
}
/**
* Set the exit code of the process, where the runtime has one (Node.js and Bun have `process`).
* The core does not call the APIs of a runtime, so the plugin, which reports the errors, sets it.
*
* @param code - The exit code
*/
function setExitCode(code) {
	const proc = globalThis.process;
	if (proc != null && typeof proc === "object") proc.exitCode = code;
}
function getStdout() {
	const stdout = globalThis.process?.stdout;
	return stdout != null && typeof stdout === "object" ? stdout : void 0;
}
/**
* Wait until stdout has written what it holds, when it holds something: the callback of an empty write
* comes after it. The wait also ends when stdout fails or closes.
*
* NOTE(kazupon): Node.js writes to a pipe later, and `process.exit()` does not wait for it, so a large
* JSON document is cut at 64KB or so when the app calls `process.exit()` after `cli()`. The wait has no
* limit: a limit would cut the document only when the reader is slow. It does not keep the process
* alive any longer than the write does. `drain` cannot end the wait: a stream emits it only after a
* `write()` that returned `false`, so a document that fits the buffer of the stream, on a pipe that
* cannot take it yet, would never end it.
*/
async function flushStdout() {
	const stdout = getStdout();
	if (stdout === void 0 || typeof stdout.writableLength !== "number" || stdout.writableLength === 0 || typeof stdout.write !== "function" || typeof stdout.once !== "function") return;
	const write = stdout.write.bind(stdout);
	const once = stdout.once.bind(stdout);
	await new Promise((resolve) => {
		const done = () => {
			for (const event of ["error", "close"]) stdout.removeListener?.(event, done);
			resolve();
		};
		for (const event of ["error", "close"]) once(event, done);
		write("", (error) => {
			if (error == null) {
				done();
				return;
			}
			/**
			* NOTE(kazupon): a stream calls back a failed write before it emits `error`, so the listener stays
			* until then: without it, a reader that stops early would crash the CLI. A stream that is already
			* destroyed emits neither, so the timer ends the wait.
			*/
			setTimeout(done);
		});
	});
}
/**
* Translate the heading of the causes of a {@linkcode CommandError}, with the i18n plugin when it is
* installed.
*
* NOTE(kazupon): the i18n plugin depends on this plugin, so this plugin cannot depend on it, and reads
* its extension as the renderer plugin does. The i18n plugin translates a built-in key that the
* resources of the app lack in English, and an older one returns the key itself: then the heading is
* the English one of this plugin.
*
* @param extensions - The extensions of the command context
* @returns The heading
*/
function translateCausedBy(extensions) {
	const heading = extensions[I18n]?.translate?.(CAUSED_BY);
	return heading && heading !== CAUSED_BY ? heading : DefaultResource.CAUSEDBY;
}
/**
* Render a {@linkcode CommandError} for the user: its message, followed by a `Caused by:` line for each
* cause in the chain. The stack traces and the code are not rendered.
*
* @param error - The error
* @param extensions - The extensions of the command context, to translate the heading of the causes
* @returns The rendered error
*/
function renderCommandError(error, extensions) {
	const causes = collectCauses(error);
	if (causes.length === 0) return error.message;
	const heading = translateCausedBy(extensions);
	return [error.message, ...causes.map((cause) => `${heading}: ${cause}`)].join("\n");
}
/**
* Create a {@linkcode JsonOutputError}, with the English message.
*
* @param code - The code of the error
* @param values - The values of the message
* @param cause - The cause of the error
* @returns The error
*/
function createJsonOutputError(code, values, cause) {
	return new JsonOutputError(formatResource(DefaultResource[code], values) || code, {
		code,
		values,
		cause
	});
}
/**
* Leave out the unknown-option errors of a `--json` that asks for JSON, which `strict` (the default) reports
* for a command without a `json` argument. `--json` is the option of gunshi, so it is not unknown to it: the
* plugin reports `json_not_supported` for it instead, with or without `strict`.
*
* @param error - The aggregate error of the validation errors
* @returns The aggregate error without them, or `undefined` when no error is left
*/
function withoutJsonOption(error) {
	if (error === void 0) return;
	const isJsonOption = (err) => isArgsValidationError(err) && err.code === ArgsValidationErrorKeys.unknownOption && err.values.rawName === "--json";
	const all = error.errors;
	const first = all.findIndex(isJsonOption);
	if (first === -1) return error;
	const errors = all.filter((err) => !isJsonOption(err));
	/**
	* NOTE(kazupon): the core takes the message from the first error that it adds to those of the parser. When that is
	* the one of `--json`, the next one takes its place, as it does without `--json`.
	*/
	const message = error.message === all[first].message ? errors[first]?.message : error.message;
	return errors.length === 0 ? void 0 : new AggregateError(errors, message);
}
/**
* Check whether the validation errors leave it unknown which command was meant: a command that is not
* found, or a command line that cannot be resolved.
*
* @param error - The aggregate error of the validation errors
* @returns `true` when one of the errors is about the command itself
*/
function leavesCommandUnknown(error) {
	return error?.errors.some((err) => isCommandNotFoundError(err) || isCommandResolutionError(err)) ?? false;
}
/**
* Decorator function to extend the command with global options.
*
* @param baseRunner - The base command runner
* @returns A command decorator that adds global options handling
*/
const decorator = (baseRunner) => async (ctx) => {
	/**
	* NOTE(kazupon): the core puts the globals still in effect on `env.globalOptions`. A command that
	* declares the same name — even with an identical schema — is not in that map, so `--version` /
	* `--help` belong to the command.
	*/
	const { values, env: { globalOptions }, extensions: { [pluginId$1]: { showValidationErrors } } } = ctx;
	/**
	* NOTE(kazupon): whether `--json` asks for JSON. `'declared'` for a command that spreads `jsonArgs`,
	* by the resolved value of its `json`, and `'undeclared'` for a command without a `json` argument, by
	* the raw tokens. Either way, the errors are printed as JSON. A command with a `json` of its own
	* handles `--json` itself.
	*/
	const jsonRequest = resolveJsonRequest(ctx.args, values, ctx.tokens);
	/**
	* NOTE(kazupon): a command with `passthrough` that does not spread `jsonArgs` passes `--json` on to the
	* other program, as the other options that it does not declare, and `ctx.passthrough` has it. The command
	* runs as without `--json`: it is not stopped with `json_not_supported`, and its errors are printed as
	* text. The help and the version are still printed as JSON, as they are answered by gunshi.
	*/
	const request = jsonRequest === "undeclared" && getPassthrough(ctx) !== void 0 ? void 0 : jsonRequest;
	const validationError = request === void 0 ? ctx.validationError : withoutJsonOption(ctx.validationError);
	/**
	* Print a JSON error to stderr, and mark the error as reported, with the exit code.
	*
	* @param error - The error
	* @param failure - The JSON error
	* @param exitCode - The exit code
	*/
	const printFailure = (error, failure, exitCode) => {
		console.error(JSON.stringify(failure));
		if (markReported(ctx, error)) setExitCode(exitCode);
	};
	/**
	* NOTE(kazupon): when the plugin has shown the validation errors to the user, they have been
	* reported: the exit code is the `validationErrorExitCode` of `cli()`, `1` by default, and `cli()`
	* ends without rejecting, as the other CLI libraries end without a stack trace. They are still
	* thrown, so that the `onErrorCommand` hook sees them. When nothing was shown
	* (`renderValidationErrors: null`, an empty message, or `usageSilent`), `cli()` rejects with them,
	* for the app to report them. So it does when the core keeps no set of reported errors for the run,
	* and then the exit code is left alone.
	*
	* With `--json`, they are printed as JSON, and the renderer of the validation errors is not called.
	* `renderValidationErrors: null` and `usageSilent` still leave them to the app.
	*
	* @param error - The aggregate error of the validation errors
	* @param createFailure - The function that creates the JSON error, for an error that is not one of
	* the validation errors
	*/
	const report = async (error, createFailure = () => createValidationFailure(ctx, error)) => {
		if (request !== void 0) {
			if (ctx.env.renderValidationErrors !== null && !ctx.env.usageSilent) printFailure(error, await createFailure(), ctx.env.validationErrorExitCode);
			throw error;
		}
		if (await showValidationErrors(error) && !ctx.env.usageSilent) {
			/**
			* NOTE(kazupon): the errors are followed by the command that shows the help of the command nearest
			* to what the user wrote, as `next` of the JSON error has it: the command itself for an argument
			* error, and the parent for an unknown command. The errors tell what is wrong, and the command tells
			* where to look next, which the message of an unknown command does not: it is the same at every
			* level. It is printed outside the renderer of the errors, so it comes after the hints that a plugin
			* such as the suggestion plugin adds, and after the errors that a renderer of the app renders.
			* `helpHint: false` leaves it out, for an app that points to the help in its own way.
			*/
			const hint = ctx.env.helpHint === false ? void 0 : await renderHelpHint(ctx, error);
			if (hint) console.error(hint);
			if (markReported(ctx, error)) setExitCode(ctx.env.validationErrorExitCode);
		}
		throw error;
	};
	if (values.version && globalOptions?.has("version") || values.help && globalOptions?.has("help") ? leavesCommandUnknown(validationError) : hasPriorityValidationError(validationError)) return await report(validationError);
	/**
	* NOTE(kazupon): `--help` and `--version` print with `log`, not with `ctx.log`, which is silenced when
	* the command is asked for JSON: the help and the version are what was asked for. `usageSilent` still
	* silences them. `--help` comes before `--version` when both are given, whichever comes first on the
	* command line: the help is what tells how to use the command. With `--json`, they are printed as one
	* JSON document, so that stdout has the JSON only, whether the command spreads `jsonArgs` or not: they
	* are answered by gunshi, not by the command, a command with `passthrough` included. A command with a
	* `json` argument of its own takes `--json` itself, and gets the text. A JSON document is waited for,
	* as the result of a command is, so that `process.exit()` after `cli()` does not cut it.
	*/
	const write = ctx.env.usageSilent ? NOOP : log$1;
	if (values.help && globalOptions?.has("help")) {
		if (jsonRequest === void 0) return await writeUsage(ctx, write);
		const json = await writeUsageJson(ctx, write);
		await flushStdout();
		return json;
	}
	if (values.version && globalOptions?.has("version")) {
		if (jsonRequest === void 0) return writeVersion(ctx, write);
		const json = writeVersionJson(ctx, write);
		await flushStdout();
		return json;
	}
	/**
	* NOTE(kazupon): `--json` given to a command that does not spread `jsonArgs` stops it before it runs,
	* as an argument error does, so that the caller does not take its text for JSON. A command with
	* `passthrough` passes it on instead, as above.
	*/
	if (request === "undeclared") return await report(/* @__PURE__ */ new AggregateError([createJsonOutputError(JsonOutputErrorKeys.notSupported)]), () => createNotSupportedFailure(ctx));
	if (validationError) return await report(validationError);
	/**
	* NOTE(kazupon): a command that has sub-commands and no `run`, run without a sub-command, prints its
	* usage instead of nothing, as `--help` does: to stdout, with exit code 0, and `cli()` returns the
	* text. Such a group is run by itself to see what it has, so it shows its usage and succeeds.
	* It is printed where the command would run, so the argument errors are reported first.
	* With `--json`, stdout has the JSON only, so the usage is not printed, and a command that spreads
	* `jsonArgs` fails for its missing result as before.
	*/
	if (request === void 0 && ctx.omitted && isWithoutRun(ctx)) return await writeUsage(ctx, write);
	/**
	* NOTE(kazupon): a deprecated command, a command under a deprecated group, and a deprecated argument that the
	* user gave still work, and each is warned of once, to stderr, before the command runs: the warning tells what
	* to use instead. They are not warned of with `--json`, whose stderr has a failure only, as one line of JSON,
	* nor with `usageSilent`, which keeps the text of gunshi off the terminal. The help, the version and the errors
	* of the arguments are answered above, without them.
	*/
	if (request === void 0 && !ctx.env.usageSilent) for (const sentence of [...await renderDeprecatedCommands(ctx), ...await renderDeprecatedArgs(ctx)]) console.error(sentence);
	let result;
	try {
		result = await baseRunner(ctx);
	} catch (error) {
		if (request === "declared")
 /**
		* NOTE(kazupon): with `--json`, any error of the command is printed as JSON, so that the caller
		* always gets JSON: the `code` of a `CommandError` is the reason, with the exit code of the error,
		* and any other error is `command_failed`, with exit code 1. It is printed with `usageSilent` too,
		* since it is not a text for humans.
		*/
		printFailure(error, createRunFailure(error), isCommandError(error) ? error.exitCode : 1);
		else if (isCommandError(error) && !ctx.env.usageSilent) {
			/**
			* NOTE(kazupon): a `CommandError` thrown from the command, or from a decorator of another plugin,
			* is a failure that the command expects. It is reported as the validation errors are: the message
			* is printed to stderr without a stack trace, the exit code is the one of the error, and `cli()`
			* ends without rejecting. It is still thrown, so that the `onErrorCommand` hook sees it after the
			* exit code is set. With `usageSilent`, nothing is printed, and `cli()` rejects with it, for the
			* app to report it. Any other error is thrown as before, and `cli()` rejects with it.
			*/
			console.error(renderCommandError(error, ctx.extensions));
			if (markReported(ctx, error)) setExitCode(error.exitCode);
		}
		throw error;
	}
	if (request !== "declared") return result;
	/**
	* Report a result that cannot be printed as JSON, and throw the error. The command has finished, so the
	* message says so.
	*
	* @param code - The code of the error
	* @param messageValues - The values of the message
	* @param cause - The cause of the error
	*/
	const fail = async (code, messageValues, cause) => {
		const error = createJsonOutputError(code, messageValues, cause);
		printFailure(error, await createResultFailure(ctx, code, messageValues), 1);
		throw error;
	};
	/**
	* NOTE(kazupon): the result is printed as one JSON document to stdout: indented on a terminal, on one
	* line otherwise. It is checked first, for the code written in JavaScript and the types cast away: it
	* must be an object, which `JSON.stringify` turns into an object.
	*/
	if (result === null || typeof result !== "object" || Array.isArray(result)) return await fail(JsonOutputErrorKeys.invalidResult);
	let text;
	try {
		text = JSON.stringify(result, null, getStdout()?.isTTY === true ? 2 : void 0);
	} catch (error) {
		return await fail(JsonOutputErrorKeys.unserializableResult, { message: messageOf(error) }, error);
	}
	if (typeof text !== "string" || !text.startsWith("{")) return await fail(JsonOutputErrorKeys.invalidResult);
	log$1(text);
	await flushStdout();
};
/**
* The entry point of global options plugin
*
* @example
* ```js
* import { cli } from '@gunshi/bone'
* import global from '@gunshi/plugin-global'
* import renderer from '@gunshi/plugin-renderer'
*
* const entry = (ctx) => {
*   // ...
* }
*
* await cli(process.argv.slice(2), entry, {
*   // ...
*
*   plugins: [
*     global(),
*     renderer()
*   ],
*
*   // ...
* })
* ```
*
* @module
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* global options plugin
*
* @returns A defined plugin as global options
*/
function global$1() {
	return plugin({
		id: pluginId$1,
		name: "global options",
		extension,
		setup(ctx) {
			for (const [name, schema] of Object.entries(COMMON_ARGS)) ctx.addGlobalOption(name, schema);
			ctx.decorateCommand(decorator);
		}
	});
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Render the header.
*
* @param ctx - A {@link CommandContext | command context}
* @returns A rendered header.
*/
function renderHeader(ctx) {
	const title = ctx.env.description || ctx.env.name || "";
	/**
	* NOTE(kazupon): the parentheses tell only what the CLI has of its name and its version: without
	* `name`, they have no empty name, and without both, there are none.
	*/
	const detail = [ctx.env.name, ctx.env.version ? `v${ctx.env.version}` : ""].filter(Boolean).join(" ");
	return Promise.resolve(title && detail ? `${title} (${detail})` : title);
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* NOTE(kazupon): the commands are listed by name in the order of the collation of English, which is the
* same on every machine. `String#localeCompare` without a locale follows the default locale of the
* process, which comes from `LANG`, so the order differed by machine (in Czech, `ch` comes after `h`),
* and its first call starts ICU, which takes milliseconds on Node.js. Most command names are lowercase
* ASCII letters, digits and `-`, which the collation orders as their code units, so two such names are
* compared without a collator.
*/
let collator;
const PLAIN_NAME = /^[a-z0-9-]*$/;
/**
* Compare two command names for the list of commands.
*
* @param a - A command name
* @param b - Another command name
* @returns A negative number when `a` comes first, a positive number when `b` comes first, and `0` when they are the same
*/
function compareNames(a, b) {
	if (PLAIN_NAME.test(a) && PLAIN_NAME.test(b)) return a < b ? -1 : a > b ? 1 : 0;
	collator ??= new Intl.Collator("en");
	return collator.compare(a, b);
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* The commands that `loadCommands` resolved from a command without `run`.
*
* NOTE(kazupon): `loadCommands` resolves the commands without the loader of a lazy command, so a resolved
* command never has the runner of a lazy command. Whether a command has a runner is known from the command
* that was given, so it is recorded for each command when the command is resolved: a lazy command always
* has a runner, which its loader returns, and a function given as the entry is one.
*/
const resolvedWithoutRun = /* @__PURE__ */ new WeakSet();
/**
* Record whether the command that was given has no `run`, for the command resolved from it.
*
* @param given - The command that was given: one of the sub-commands of the context, or its entry command
* @param resolved - The command that `loadCommands` resolved from it
* @returns The resolved command
*/
function recordRunner(given, resolved) {
	if (typeof given === "object" && given !== null && given.run == null) resolvedWithoutRun.add(resolved);
	return resolved;
}
/**
* Check if a command that `loadCommands` resolved comes from a command without `run`.
*
* @param resolved - A command from `loadCommands`
* @returns `true` if the command that was given has no `run`
*/
function isResolvedWithoutRun(resolved) {
	return resolvedWithoutRun.has(resolved);
}
/**
* The commands that `loadCommands` resolved from the command of the context, whose help is printed.
*
* NOTE(kazupon): the core lists the command of the context among its sub-commands, marked with `entry`: the
* entry at the root, and a copy of a group under the last name of its path at a nested level. A plugin may
* add a command with the same name, marked with `entry` too, so the row is told by the command that it
* comes from, not by its name.
*/
const resolvedFromContext = /* @__PURE__ */ new WeakSet();
/**
* Record whether the command that was given is the command of the context, for the command resolved from
* it.
*
* @param given - The command that was given: one of the sub-commands of the context, or its entry command
* @param own - The command of the context, as the core lists it among its sub-commands
* @param resolved - The command that `loadCommands` resolved from it
* @returns The resolved command
*/
function recordContextCommand(given, own, resolved) {
	if (own != null && given === own) resolvedFromContext.add(resolved);
	return resolved;
}
/**
* Check if a command that `loadCommands` resolved comes from the command of the context.
*
* @param resolved - A command from `loadCommands`
* @returns `true` if the command that was given is the command of the context
*/
function isResolvedFromContext(resolved) {
	return resolvedFromContext.has(resolved);
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* The unique identifier for usage renderer plugin.
*/
const pluginId = namespacedId("renderer");
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* NOTE(kazupon): the columns of the usage are aligned by padding, and padding by `String#length`
* counts UTF-16 code units, which is not what a terminal draws: a full-width character takes two
* columns, a combining mark takes none, and a joined emoji takes two however many code points it is
* written with. The text is walked by grapheme, so that a mark or a joiner is part of the character
* it belongs to, and each grapheme is measured by the code point it starts with.
*
* JavaScript has no `\p{East_Asian_Width=Wide}` escape. Wide columns are those the engine already
* classifies as Han / Hiragana / Katakana / Hangul or emoji-presentation, plus the fullwidth slice
* of Halfwidth and Fullwidth Forms. Katakana is matched by script extensions, which include wide
* characters of the Common script such as `ー`, `・`, `、` and `「`. This approximation counts some
* wide or fullwidth characters as one column, including `〒`, `㈱` and the ideographic space.
* Unicode updates then come with the runtime.
*/
const WIDE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script_Extensions=Katakana}\p{Script=Hangul}\p{Emoji_Presentation}]/u;
const ZERO_WIDTH = /[\p{Default_Ignorable_Code_Point}\p{Mn}]/u;
function graphemeWidth(codePoint) {
	const ch = String.fromCodePoint(codePoint);
	if (ZERO_WIDTH.test(ch)) return 0;
	/**
	* Halfwidth and Fullwidth Forms: only the fullwidth slices are two columns. The halfwidth
	* Katakana and Hangul forms in this block would otherwise match WIDE.
	*/
	if (codePoint >= 65280 && codePoint <= 65519) {
		if (codePoint >= 65281 && codePoint <= 65376 || codePoint >= 65504 && codePoint <= 65510) return 2;
		return 1;
	}
	return WIDE.test(ch) ? 2 : 1;
}
/**
* NOTE(kazupon): the segmenter is made when a string first needs it, not when the module is loaded.
* The first `Intl` service of a process starts ICU, which takes milliseconds on Node.js, and every
* run of a CLI loads this module, while only the usage measures strings. The names, the options and
* the value symbols of the usage are mostly printable ASCII, where each character is a grapheme of its
* own and one column wide, so such a string is measured by its length, and needs no segmenter.
*/
let segmenter$1;
const PRINTABLE_ASCII = /^[\x20-\x7e]*$/;
/**
* Measure the columns a terminal draws a string in.
*
* @param value - A string to measure
* @returns The number of columns
*/
function displayWidth(value) {
	if (PRINTABLE_ASCII.test(value)) return value.length;
	segmenter$1 ??= new Intl.Segmenter();
	let width = 0;
	for (const { segment } of segmenter$1.segment(value)) width += graphemeWidth(segment.codePointAt(0));
	return width;
}
/**
* Pad a string with spaces until it is drawn in the given number of columns.
*
* @param value - A string to pad
* @param width - The number of columns to pad it to
* @returns The padded string
*/
function padEndToWidth(value, width) {
	const padding = width - displayWidth(value);
	return padding > 0 ? value + " ".repeat(padding) : value;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const COMMON_ARGS_KEYS = Object.keys(COMMON_ARGS);
function isHiddenArg(schema) {
	return schema.hidden === true || isDeprecated$1(schema.deprecated);
}
function getVisibleOptionalArgs(args) {
	return Object.entries(args).filter(([, schema]) => schema.type !== "positional" && !isHiddenArg(schema));
}
function getVisiblePositionalArgs(args) {
	return Object.entries(args).filter(([, schema]) => schema.type === "positional" && !isHiddenArg(schema));
}
/**
* Render the usage.
*
* @param ctx - A {@link CommandContext | command context}
* @returns A rendered usage.
*/
async function renderUsage(ctx) {
	const messages = [];
	if (ctx.callMode === "subCommand") {
		/**
		* NOTE(kazupon): the help of a deprecated command, and of a command under a deprecated group, says so after
		* the description, with what to use instead, as the warning does when it runs. The lists leave it out.
		*/
		const lines = [await resolveDescription(ctx), ...await renderDeprecatedCommands(ctx)].filter(Boolean);
		if (lines.length > 0) messages.push(...lines, "");
	}
	messages.push(...await renderUsageSection(ctx), "");
	/**
	* NOTE(kazupon): the sections after the commands section are rendered before it, as the description of the
	* command is: the section localizes the description of each command that it lists, which loads the resource
	* of that command under its name. A runnable entry is listed as its definition, so its definition would
	* otherwise replace the translations of the command that runs.
	*/
	const sections = [];
	const passthroughDescription = await resolvePassthroughDescription(ctx);
	if (hasPositionalArgs(ctx.args) || passthroughDescription) sections.push(...await renderPositionalArgsSection(ctx, passthroughDescription), "");
	if (hasOptionalArgs(ctx.args)) sections.push(...await renderOptionalArgsSection(ctx), "");
	const examples = await renderExamplesSection(ctx);
	if (examples.length > 0) sections.push(...examples, "");
	if (await listsCommands(ctx)) messages.push(...await renderCommandsSection(ctx), "");
	return [...messages, ...sections].join("\n");
}
/**
* Render the positional arguments section
*
* @param ctx - A {@link CommandContext | command context}
* @param passthroughDescription - The description of the arguments that the command passes on, for its row
* @returns A rendered arguments section
*/
async function renderPositionalArgsSection(ctx, passthroughDescription) {
	const messages = [];
	messages.push(`${await ctx.extensions[pluginId].text(resolveBuiltInKey("ARGUMENTS"))}:`);
	messages.push(await generatePositionalArgsUsage(ctx, passthroughDescription));
	return messages;
}
/**
* Resolve the description of the arguments that a command with `passthrough` passes on to another program.
*
* NOTE(kazupon): the core marks the context of such a command with its `passthrough`, as the context has the
* arguments that it passes on, and not whether it passes them on. The description is a translation of the key
* `passthrough` of the command first, as for its description, and then the text of `passthrough`. `true` has no
* text, so the help shows the arguments in the usage only, unless there is a translation.
*
* @param ctx - A {@link CommandContext | command context}
* @returns The description, or an empty string for a command without `passthrough`, or without a description
*/
async function resolvePassthroughDescription(ctx) {
	const passthrough = getPassthrough(ctx);
	if (passthrough === void 0) return "";
	return await ctx.extensions[pluginId].text(resolveKey("passthrough", ctx.name)) || (typeof passthrough === "string" ? passthrough.trim() && passthrough : "");
}
/**
* Render the optional arguments section
*
* @param ctx - A {@link CommandContext | command context}
* @returns A rendered options section
*/
async function renderOptionalArgsSection(ctx) {
	const messages = [];
	messages.push(`${await ctx.extensions[pluginId].text(resolveBuiltInKey("OPTIONS"))}:`);
	messages.push(await generateOptionalArgsUsage(ctx, getOptionalArgsPairs(ctx)));
	return messages;
}
/**
* Render the examples section
*
* @param ctx - A {@link CommandContext | command context}
* @returns A rendered examples section
*/
async function renderExamplesSection(ctx) {
	const messages = [];
	const resolvedExamples = await resolveExamples(ctx);
	if (resolvedExamples) {
		/**
		* NOTE(kazupon): an empty line of the examples, such as the one between two examples, is not
		* indented, so that it does not end with spaces (#893). A line is padded only for what follows
		* it, as a row without a description is (#727, #872). The lines are split at a CRLF line break
		* too, so that a blank line of examples written with CRLF is empty as well.
		*/
		const examples = resolvedExamples.split(/\r?\n/).map((example) => example === "" ? example : example.padStart(ctx.env.leftMargin + example.length));
		messages.push(`${await ctx.extensions[pluginId].text(resolveBuiltInKey("EXAMPLES"))}:`, ...examples);
	}
	return messages;
}
/**
* Render the usage section
*
* @param ctx - A {@link CommandContext | command context}
* @returns A rendered usage section
*/
async function renderUsageSection(ctx) {
	const messages = [`${await ctx.extensions[pluginId].text(resolveBuiltInKey("USAGE"))}:`];
	const usageStr = await makeUsageSymbols(ctx);
	messages.push(usageStr.padStart(ctx.env.leftMargin + usageStr.length));
	return messages;
}
async function makeUsageSymbols(ctx) {
	const messages = [await resolveEntry(ctx)];
	/**
	* NOTE(kazupon): the usage line of a sub-command names its full path, a group run without a
	* sub-command included: `demo records`, not `demo`, which reads as if the sub-commands of the group
	* were the commands of the CLI. `[COMMANDS]` goes with the commands section (see `listsCommands`).
	*/
	if (ctx.callMode === "subCommand") messages.push(` ${await resolveSubCommand(ctx)}`);
	if (await listsCommands(ctx)) messages.push(` [${await ctx.extensions[pluginId].text(resolveBuiltInKey("COMMANDS"))}]`);
	const optionsSymbols = await generateOptionsSymbols(ctx, ctx.args, ctx.toKebab);
	if (optionsSymbols) messages.push(" ", optionsSymbols);
	const positionalSymbols = generatePositionalSymbols(ctx.args);
	if (positionalSymbols) messages.push(" ", positionalSymbols);
	/**
	* NOTE(kazupon): a command with `passthrough` takes the arguments that it does not declare, to pass them on to
	* another program, after its own: `[ARGUMENTS ...]`, with the heading of the ARGUMENTS section, in the form of
	* a positional argument that takes any number.
	*/
	if (getPassthrough(ctx) !== void 0) messages.push(` [${await ctx.extensions[pluginId].text(resolveBuiltInKey("ARGUMENTS"))} ...]`);
	return messages.join("");
}
/**
* Render the commands section
*
* @param ctx - A {@link CommandContext | command context}
* @returns A rendered commands section
*/
async function renderCommandsSection(ctx) {
	const messages = [`${await ctx.extensions[pluginId].text(resolveBuiltInKey("COMMANDS"))}:`];
	const loadedCommands = (await ctx.extensions?.[pluginId].loadCommands() || []).filter((cmd) => !isEntryWithoutRun(ctx, cmd));
	const commandSymbols = await Promise.all(loadedCommands.map(async (cmd) => await makeCommandSymbol(ctx, cmd)));
	const symbolMaxLength = Math.max(...commandSymbols.map((symbol) => displayWidth(symbol)));
	const commandsStr = (await Promise.all(loadedCommands.map(async (cmd) => await ctx.extensions[pluginId].localizeCommandDescription(cmd)))).map((desc, index) => {
		const commandStr = commandSymbols[index];
		const command = desc ? `${padEndToWidth(commandStr, symbolMaxLength + ctx.env.middleMargin)}${desc}` : commandStr;
		return `${command.padStart(ctx.env.leftMargin + command.length)}`;
	});
	messages.push(...commandsStr, "", `${await ctx.extensions[pluginId].text(resolveBuiltInKey("FORMORE"))}:`);
	/**
	* NOTE(kazupon): the commands are pointed to with one line, a placeholder in place of the name of the
	* command, not with a line for each command of the section above: those lines named the same commands
	* again, and grew with them. The CLI is named the same way the usage line and the entry row of the
	* section above name it, because `CliOptions.name` is optional and the line would otherwise invite the
	* reader to run `undefined <COMMAND> --help`.
	*/
	const entry = await resolveEntry(ctx);
	const commandHelp = `${ctx.commandPath && ctx.commandPath.length > 0 ? `${entry} ${ctx.commandPath.join(" ")}` : entry} <${await ctx.extensions[pluginId].text(resolveBuiltInKey("COMMAND"))}> --help`;
	messages.push(commandHelp.padStart(ctx.env.leftMargin + commandHelp.length));
	return messages;
}
async function makeCommandSymbol(ctx, cmd) {
	/**
	* NOTE(kazupon): the row describes `cmd`, so its symbols come from what `cmd` declares.
	* A lazy command is described by the definition that is given to `lazy`, since the command
	* list does not run the loader.
	*/
	const args = cmd.args || {};
	const optionSymbol = await generateOptionsSymbols(ctx, args, cmd.toKebab);
	const positionalSymbol = generatePositionalSymbols(args);
	let commandStr = cmd.entry ? cmd.name === void 0 || cmd.name === "(anonymous)" ? `[${await resolveEntry(ctx)}]` : `[${cmd.name}]` : cmd.name || "";
	if (optionSymbol) {
		if (commandStr) commandStr += " ";
		commandStr += `${optionSymbol}`;
	}
	if (positionalSymbol) {
		if (commandStr) commandStr += " ";
		commandStr += `${positionalSymbol}`;
	}
	return commandStr;
}
/**
* Resolve the entry command name
*
* @param ctx - A {@link CommandContext | command context}
* @returns The entry command name
*/
async function resolveEntry(ctx) {
	return ctx.env.name || await ctx.extensions[pluginId].text(resolveBuiltInKey("COMMAND"));
}
/**
* Resolve the sub command name
*
* @param ctx - A {@link CommandContext | command context}
* @returns The sub command name
*/
async function resolveSubCommand(ctx) {
	if (ctx.commandPath && ctx.commandPath.length > 0) return ctx.commandPath.join(" ");
	return ctx.name || await ctx.extensions[pluginId].text(resolveBuiltInKey("SUBCOMMAND"));
}
/**
* Resolve the command description
*
* @param ctx - A {@link CommandContext | command context}
* @returns resolved command description
*/
async function resolveDescription(ctx) {
	return await ctx.extensions[pluginId].text(resolveKey("description", ctx.name)) || ctx.description || "";
}
/**
* Resolve the command examples
*
* @param ctx - A {@link CommandContext | command context}
* @returns resolved command examples, if not resolved, return empty string
*/
async function resolveExamples(ctx) {
	const ret = await ctx.extensions[pluginId].text(resolveKey("examples", ctx.name));
	if (ret) return ret;
	return await resolveExamples$1(ctx, (ctx.env.subCommands?.get(ctx.name || ""))?.examples);
}
/**
* Check if a row of the commands section is an entry command without `run`
*
* NOTE(kazupon): the core lists the command itself among its sub-commands, marked with `entry`, for the
* command that runs when no sub-command is given. A command without `run` runs nothing then, so its row
* would name a command that does not exist. Each row is checked against its own command, which
* `loadCommands` records. `loadCommands` does not run the loader of a lazy command, which may return a
* command without `run` too, so the row that comes from the command of the context, which `loadCommands`
* records as well, is checked by the mark of the core too, which loaded the command and prints its usage
* when it runs. The other rows marked with `entry`, such as a command that a plugin adds, even with the same
* name, are checked against their own commands.
*
* @param ctx - A {@link CommandContext | command context}
* @param cmd - A command from `loadCommands`
* @returns True if the row is an entry command, and the command has no `run`
*/
function isEntryWithoutRun(ctx, cmd) {
	return cmd.entry === true && (isResolvedWithoutRun(cmd) || isResolvedFromContext(cmd) && isWithoutRun(ctx));
}
/**
* Check if the command has sub commands
*
* NOTE(kazupon): the list has the command itself too, unless the command is internal, so it has
* sub-commands with two or more rows, or with a row that is not an entry: a lone entry is the command
* itself. The rows of the entry commands without `run` are left out of the section, so it is rendered
* only when a row is left, and no empty section and no `[COMMANDS]` are rendered.
*
* @param ctx - A {@link CommandContext | command context}
* @returns True if the command has sub commands
*/
async function hasCommands(ctx) {
	const loadedCommands = await ctx.extensions?.[pluginId].loadCommands() || [];
	return (loadedCommands.length > 1 || loadedCommands.some((cmd) => !cmd.entry)) && loadedCommands.some((cmd) => !isEntryWithoutRun(ctx, cmd));
}
/**
* Check if the usage lists commands: the commands section, and `[COMMANDS]` in the usage line
*
* NOTE(kazupon): the section and `[COMMANDS]` go together, at every level, so that the usage line
* takes a command whenever the section lists one, and the rows read as the commands that follow the
* path, not as the commands of the CLI (#870). Where the commands come from does not matter: a command
* that a plugin adds runs as one that the CLI declares (#768, #869). Both parts ask this one function,
* so that a change to one of them does not leave the other behind.
*
* @param ctx - A {@link CommandContext | command context}
* @returns True if the usage lists commands
*/
async function listsCommands(ctx) {
	return ctx.omitted && await hasCommands(ctx);
}
/**
* Check if the command has optional arguments
*
* @param args - A {@link Args | command optional arguments}
* @returns True if the command has options
*/
function hasOptionalArgs(args) {
	return getVisibleOptionalArgs(args).length > 0;
}
/**
* Check if the command has positional arguments
*
* @param args - A {@link Args | command positional arguments}
* @returns True if the command has options
*/
function hasPositionalArgs(args) {
	return getVisiblePositionalArgs(args).length > 0;
}
/**
* Make the symbol of the value that an option takes
*
* NOTE(kazupon): the value is in angle brackets whether the option has a default or not, because the
* value must follow the option whenever the option is given: the default is shown as
* `(default: VALUE)`. Square brackets would read as a value that may be left out, as in other CLIs.
* The value is named by the option, not by the `metavar` of the schema: the combinators give every
* schema a `metavar`, the name of its type such as `string` and `custom`, which would name the values
* of the options that they build unlike those of the others.
*
* @param name - The name of the option
* @param schema - The {@link ArgSchema | schema} of the option
* @param toKebab - Whether the name is converted to kebab-case
* @returns The symbol of the value
*/
function makeValueSymbol(name, schema, toKebab) {
	return `<${resolveDisplayName(name, schema, toKebab)}>`;
}
/**
* Generate options symbols for usage
*
* NOTE(kazupon): `[OPTIONS]` stands for the options that may be left out, as in the usage of other CLIs,
* and each required option is spelled out after it, as a required positional argument is, so that the
* usage tells what a command needs. An option with a default, and a boolean, is required only when its
* schema says so. `<OPTIONS>`, which meant that an option had no default, said nothing that the reader
* could act on: the `--help` and `--version` of the global options have none.
*
* @param ctx - A {@link CommandContext | command context}
* @param args - {@link Args | command arguments}
* @param toKebab - Whether the names of the options are converted to kebab-case
* @returns Options symbols for usage
*/
async function generateOptionsSymbols(ctx, args, toKebab) {
	const visibleOptionalArgs = getVisibleOptionalArgs(args);
	const symbols = [];
	if (visibleOptionalArgs.some(([, schema]) => !schema.required)) symbols.push(`[${await ctx.extensions[pluginId].text(resolveBuiltInKey("OPTIONS"))}]`);
	for (const [name, schema] of visibleOptionalArgs) {
		if (!schema.required) continue;
		const option = `--${resolveDisplayName(name, schema, toKebab)}`;
		symbols.push(schema.type === "boolean" ? option : `${option} ${makeValueSymbol(name, schema, toKebab)}`);
	}
	return symbols.join(" ");
}
/**
* Get the visible optional arguments in the order of the options section: the options of the command
* first, and the global options in effect after them, as the help as JSON lists them too (see
* {@linkcode orderGlobalOptionsLast})
*
* @param ctx - A {@link CommandContext | command context}
* @returns The visible optional arguments, the options of the command first
*/
function getOrderedOptionalArgs(ctx) {
	return orderGlobalOptionsLast(getVisibleOptionalArgs(ctx.args), ctx.env.globalOptions);
}
/**
* Get optional arguments pairs for usage
*
* @param ctx - A {@link CommandContext | command context}
* @returns Options pairs for usage
*/
function getOptionalArgsPairs(ctx) {
	/**
	* NOTE(kazupon): an argument owns the name that it renders under, so the negated form of another
	* option must not be listed under it (#732). The names are compared as they are rendered, because
	* `toKebab` can bring two different keys under one name (#743). A `hidden` argument counts: it is
	* not listed, and neither is a negated form that would take its name.
	*/
	const optionNames = resolveOptionNames(ctx.args, ctx.toKebab);
	return getOrderedOptionalArgs(ctx).reduce((acc, [name, schema]) => {
		const displayName = resolveDisplayName(name, schema, ctx.toKebab);
		let key = makeShortLongOptionPair(schema, name, ctx.toKebab);
		if (schema.type !== "boolean") key = `${key} ${makeValueSymbol(name, schema, ctx.toKebab)}`;
		acc[name] = key;
		if (schema.type === "boolean" && schema.negatable && !COMMON_ARGS_KEYS.includes(name)) {
			const negatedName = `no-${displayName}`;
			if (!optionNames.has(negatedName)) acc[`no-${name}`] = `--${negatedName}`;
		}
		return acc;
	}, Object.create(null));
}
const resolveNegatableKey = (key) => key.slice(3);
/**
* Check whether a row of the options is the negated form of an option, which has no default: its key
* is one that no argument answers to, or the key of an argument that is rendered under another name, as
* `toKebab` of one of the two can make them.
*
* @param ctx - A {@link CommandContext | command context}
* @param key - The key of the row
* @param value - The option as the row renders it
* @returns `true` if the row is a negated form
*/
function isNegatedRow(ctx, key, value) {
	if (!key.startsWith("no-")) return false;
	const schema = ctx.args[key];
	return !schema || !value.includes(`--${resolveDisplayName(key, schema, ctx.toKebab)}`);
}
function resolveNegatableType(key, ctx) {
	/**
	* NOTE(kazupon): the key of an argument wins over the option that a negated form negates, and a
	* negated form is a boolean flag whether or not the option it negates can be reached from here.
	*/
	return (ctx.args[key] ?? ctx.args[resolveNegatableKey(key)])?.type ?? "boolean";
}
async function generateDefaultDisplayValue(ctx, schema) {
	return `${await ctx.extensions[pluginId].text(resolveBuiltInKey("DEFAULT"))}: ${displayValue(schema.default)}`;
}
/**
* Display a value of an argument, such as its default
*
* NOTE(kazupon): a value that cannot be seen, such as an empty string, is written as in JSON: `""` and `[]`.
* Without it, `(default: )` reads as a default that is missing.
*
* @param value - The value
* @returns The text of the value
*/
function displayValue(value) {
	const text = String(value);
	return text.trim() === "" ? JSON.stringify(Array.isArray(value) ? value : text) : text;
}
async function resolveDisplayValue(ctx, key) {
	const schema = ctx.args[key];
	if ((schema.type === "boolean" || schema.type === "number" || schema.type === "string" || schema.type === "custom") && schema.default !== void 0) return `(${await generateDefaultDisplayValue(ctx, schema)})`;
	if (schema.type === "enum") {
		const _default = schema.default === void 0 ? "" : await generateDefaultDisplayValue(ctx, schema);
		/**
		* NOTE(kazupon): an `enum` argument that has a `parse` function needs no `choices`, as args-tokens
		* resolves its value with the function. There is no list to show then (#800).
		*/
		if (!Array.isArray(schema.choices)) return _default ? `(${_default})` : "";
		const choices = `${await ctx.extensions[pluginId].text(resolveBuiltInKey("CHOICES"))}: ${schema.choices.map(displayValue).join(" | ")}`;
		return `(${_default ? `${_default}, ${choices}` : choices})`;
	}
	return "";
}
/**
* Generate optional arguments usage
*
* @param ctx - A {@link CommandContext | command context}
* @param optionsPairs - Options pairs for usage
* @returns Generated options usage
*/
async function generateOptionalArgsUsage(ctx, optionsPairs) {
	const optionsPairsEntries = Object.entries(optionsPairs);
	if (optionsPairsEntries.length === 0) return "";
	const optionsMaxLength = Math.max(...optionsPairsEntries.map(([, value]) => displayWidth(value)));
	const optionSchemaMaxLength = ctx.env.usageOptionType ? Math.max(...optionsPairsEntries.map(([key]) => displayWidth(resolveNegatableType(key, ctx)))) : 0;
	return (await Promise.all(optionsPairsEntries.map(async ([key, value]) => {
		let rawDesc = await ctx.extensions[pluginId].text(resolveArgKey(key, ctx.name));
		if (!rawDesc && !ctx.args[key] && key.startsWith("no-")) {
			/**
			* NOTE(kazupon): only a key that no argument answers to may be read as the negated form of
			* another option, and only when that option is there to be negated.
			*/
			const name = resolveNegatableKey(key);
			const schema = ctx.args[name];
			if (schema) {
				const optionKey = makeShortLongOptionPair(schema, name, ctx.toKebab);
				rawDesc = composeNegatableDescription(await ctx.extensions[pluginId].text(resolveBuiltInKey("NEGATABLE"), { option: optionKey }), optionKey);
			}
		}
		const optionsSchema = ctx.env.usageOptionType ? `[${resolveNegatableType(key, ctx)}] ` : "";
		const valueDesc = ctx.env.usageOptionValue === false || isNegatedRow(ctx, key, value) ? "" : await resolveDisplayValue(ctx, key);
		const desc = `${optionsSchema && (rawDesc || valueDesc) ? padEndToWidth(optionsSchema, optionSchemaMaxLength + 3) : optionsSchema.trimEnd()}${rawDesc}`;
		const option = `${desc.length + valueDesc.length > 0 ? padEndToWidth(value, optionsMaxLength + ctx.env.middleMargin) : value}${desc}${valueDesc ? ` ${valueDesc}` : ""}`;
		return `${option.padStart(ctx.env.leftMargin + option.length)}`;
	}))).join("\n");
}
function getPositionalArgs(args) {
	return getVisiblePositionalArgs(args);
}
async function generatePositionalArgsUsage(ctx, passthroughDescription) {
	const rows = await Promise.all(getPositionalArgs(ctx.args).map(async ([name]) => [name, await ctx.extensions[pluginId].text(resolveArgKey(name, ctx.name)) || ctx.args[name].description || ""]));
	if (passthroughDescription) rows.push([`${await ctx.extensions[pluginId].text(resolveBuiltInKey("ARGUMENTS"))} ...`, passthroughDescription]);
	if (rows.length === 0) return "";
	const argsMaxLength = Math.max(...rows.map(([name]) => displayWidth(name)));
	return rows.map(([name, desc]) => {
		const arg = desc ? `${padEndToWidth(name, argsMaxLength + ctx.env.middleMargin)} ${desc}` : name;
		return `${arg.padStart(ctx.env.leftMargin + arg.length)}`;
	}).join("\n");
}
function generatePositionalSymbols(args) {
	const visiblePositionalArgs = getVisiblePositionalArgs(args);
	return visiblePositionalArgs.length > 0 ? visiblePositionalArgs.map(([name, arg]) => {
		const elements = [];
		if (arg.multiple) {
			if (arg.required) elements.push(`<${name}>`);
			elements.push(`[<${name}> ...]`);
		} else elements.push(isRequiredSinglePositionalArg(arg) ? `<${name}>` : `[<${name}>]`);
		return elements.join(" ");
	}).join(" ") : "";
}
function isRequiredSinglePositionalArg(arg) {
	if (arg.required === true) return true;
	if (arg.required === false) return false;
	return arg.default == null;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Render the validation errors.
*
* @param ctx - A {@link CommandContext | command context}
* @param error - An {@link AggregateError} of option in `args-token` validation
* @returns A rendered validation error.
*/
async function renderValidationErrors(ctx, error) {
	const messages = [];
	for (const err of error.errors) messages.push(await localizeValidationError(ctx, err));
	return messages.join("\n");
}
/**
* The entry point of usage renderer plugin
*
* @example
* ```js
* import { cli } from '@gunshi/bone'
* import global from '@gunshi/plugin-global'
* import renderer from '@gunshi/plugin-renderer'
*
* const entry = (ctx) => {
*   // ...
* }
*
* await cli(process.argv.slice(2), entry, {
*   // ...
*
*   plugins: [
*     global(),
*     renderer()
*   ],
*
*   // ...
* })
* ```
*
* @module
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const i18nPluginId = namespacedId("i18n");
const dependencies = [{
	id: i18nPluginId,
	optional: true
}];
/**
* usage renderer plugin
*
* @returns A defined plugin as usage renderer
*/
function renderer() {
	return plugin({
		id: pluginId,
		name: "usage renderer",
		dependencies,
		extension: (ctx, cmd) => {
			const i18n = ctx.extensions[i18nPluginId];
			let cachedCommands;
			async function loadCommands() {
				if (cachedCommands) return cachedCommands;
				const own = ctx.callMode === "entry" ? ctx.env.entryCommand : ctx.env.subCommands?.get(ctx.commandPath?.[ctx.commandPath.length - 1] ?? "");
				const subCommands = [...ctx.env.subCommands || []];
				const allCommands = await Promise.all(subCommands.map(async ([name, cmd]) => recordContextCommand(cmd, own, recordRunner(cmd, await resolveLazyCommand(cmd, name)))));
				const entryCommand = ctx.env.entryCommand;
				if (ctx.callMode === "entry" && subCommands.length > 0 && entryCommand && !subCommands.some(([, command]) => command === entryCommand)) allCommands.push(recordContextCommand(entryCommand, own, recordRunner(entryCommand, await resolveLazyCommand(entryCommand, ANONYMOUS_COMMAND_NAME))));
				cachedCommands = allCommands.filter((cmd) => !cmd.internal && !isDeprecated$1(cmd.deprecated)).filter(Boolean);
				cachedCommands.sort((a, b) => {
					if (a.entry && !b.entry) return -1;
					if (!a.entry && b.entry) return 1;
					if (a.name && b.name) return compareNames(a.name, b.name);
					if (a.name && !b.name) return -1;
					if (!a.name && b.name) return 1;
					return 0;
				});
				return cachedCommands;
			}
			/**
			* Resolve the description of a command in the command list.
			*
			* NOTE(kazupon): the description is localized the way the command's own help localizes it,
			* which needs that command's resource. `text()` is bound to the command that is running, so it
			* cannot answer for another one. The i18n plugin loads a resource into the adapter under the
			* name of the command it is given, and `translate()` reads it back from there (#748).
			*
			* @param target - A command from `loadCommands`
			* @returns The description to show for the command
			*/
			async function localizeCommandDescription(target) {
				const fallback = target.description || "";
				if (!i18n || !target.name) return fallback;
				const commandCtx = await createCommandContext({
					args: target.args,
					command: target,
					callMode: target.entry ? "entry" : "subCommand",
					extensions: {}
				});
				await i18n.loadResource(i18n.locale, commandCtx, target);
				return await i18n.translate(resolveKey("description", target.name)) || fallback;
			}
			return {
				text: localizable(ctx, cmd, i18n?.translate),
				loadCommands,
				localizeCommandDescription
			};
		},
		setup: (ctx) => {
			ctx.decorateHeaderRenderer(async (_baseRenderer, cmdCtx) => await renderHeader(cmdCtx));
			ctx.decorateUsageRenderer(async (_baseRenderer, cmdCtx) => await renderUsage(cmdCtx));
			ctx.decorateValidationErrorsRenderer(async (_baseRenderer, cmdCtx, error) => await renderValidationErrors(cmdCtx, error));
		}
	});
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
const EMPTY_RENDERER = () => Promise.resolve("");
/**
* Factory function for creating a decorators manager.
*
* @returns A new decorators manager instance
*/
function createDecorators() {
	/**
	* private states
	*/
	const headerDecorators = [];
	const usageDecorators = [];
	const validationDecorators = [];
	const commandDecorators = [];
	/**
	* helper function for building renderers
	*/
	function buildRenderer(decorators, defaultRenderer) {
		if (decorators.length === 0) return defaultRenderer;
		let renderer = defaultRenderer;
		for (const decorator of decorators) {
			const previousRenderer = renderer;
			renderer = (ctx) => decorator(previousRenderer, ctx);
		}
		return renderer;
	}
	/**
	* public interfaces
	*/
	return Object.freeze({
		addHeaderDecorator(decorator) {
			headerDecorators.push(decorator);
		},
		addUsageDecorator(decorator) {
			usageDecorators.push(decorator);
		},
		addValidationErrorsDecorator(decorator) {
			validationDecorators.push(decorator);
		},
		addCommandDecorator(decorator) {
			commandDecorators.push(decorator);
		},
		get commandDecorators() {
			return [...commandDecorators];
		},
		getHeaderRenderer() {
			return buildRenderer(headerDecorators, EMPTY_RENDERER);
		},
		getUsageRenderer() {
			return buildRenderer(usageDecorators, EMPTY_RENDERER);
		},
		getValidationErrorsRenderer() {
			if (validationDecorators.length === 0) return EMPTY_RENDERER;
			let renderer = EMPTY_RENDERER;
			for (const decorator of validationDecorators) {
				const previousRenderer = renderer;
				renderer = (ctx, error) => decorator(previousRenderer, ctx, error);
			}
			return renderer;
		}
	});
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Factory function for creating a plugin context.
*
* @typeParam G - A type extending {@linkcode GunshiParams} to specify the shape of command parameters.
*
* @param decorators - A {@linkcode Decorators} instance.
* @param initialSubCommands - Initial sub commands map.
* @returns A new {@linkcode PluginContext} instance.
*/
function createPluginContext(decorators, initialSubCommands) {
	/**
	* private states
	*/
	const globalOptions = /* @__PURE__ */ new Map();
	const subCommands = new Map(initialSubCommands || []);
	/**
	* public interfaces
	*/
	return Object.freeze({
		get globalOptions() {
			return new Map(globalOptions);
		},
		addGlobalOption(name, schema) {
			if (!name) throw new Error("Option name must be a non-empty string");
			if (globalOptions.has(name)) throw new Error(`Global option '${name}' is already registered`);
			/**
			* NOTE(kazupon): a short name belongs to one option. The global options of a CLI come from
			* plugins that know nothing of each other, so two of them may reach for the same letter, and
			* the parser would then match both and give neither the value that was typed. The one that
			* asked first keeps the letter, and the other keeps its long name — the same way a global
			* option gives its short name up to an argument of the command that claims it.
			*/
			const taken = schema.short && findGlobalOptionByShort(globalOptions, schema.short);
			if (taken) {
				console.warn(`Short name '-${schema.short}' of the global option '${name}' is already used by '${taken}'. Global option '${name}' is registered without it.`);
				globalOptions.set(name, {
					...schema,
					short: void 0
				});
				return;
			}
			globalOptions.set(name, schema);
		},
		get subCommands() {
			return new Map(subCommands);
		},
		addCommand(name, command) {
			if (!name) throw new Error("Command name must be a non-empty string");
			if (!command) return;
			if (subCommands.has(name)) throw new Error(`Command '${name}' is already registered`);
			subCommands.set(name, command);
		},
		hasCommand(name) {
			return subCommands.has(name);
		},
		decorateHeaderRenderer(decorator) {
			decorators.addHeaderDecorator(decorator);
		},
		decorateUsageRenderer(decorator) {
			decorators.addUsageDecorator(decorator);
		},
		decorateValidationErrorsRenderer(decorator) {
			decorators.addValidationErrorsDecorator(decorator);
		},
		decorateCommand(decorator) {
			decorators.addCommandDecorator(decorator);
		}
	});
}
/**
* Find the global option that already uses a short name.
*
* @param globalOptions - The global options registered so far
* @param short - A short name, without the leading dash
* @returns The name of the global option that uses it, or `undefined`
*/
function findGlobalOptionByShort(globalOptions, short) {
	for (const [name, schema] of globalOptions) if (schema.short === short) return name;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Resolve plugin dependencies using topological sort
*
* @param plugins - Array of plugins to resolve
* @returns Array of plugins sorted by dependencies
*/
function resolveDependencies(plugins) {
	const sorted = [];
	const visited = /* @__PURE__ */ new Set();
	const visiting = /* @__PURE__ */ new Set();
	const pluginMap = /* @__PURE__ */ new Map();
	for (const plugin of plugins) {
		if (typeof plugin.id !== "string" || plugin.id.length === 0) throw new Error("Plugin id must be a non-empty string");
		if (pluginMap.has(plugin.id)) console.warn(`Duplicate plugin id detected: \`${plugin.id}\``);
		pluginMap.set(plugin.id, plugin);
	}
	function visit(plugin) {
		if (typeof plugin.id !== "string" || plugin.id.length === 0) throw new Error("Plugin id must be a non-empty string");
		if (visited.has(plugin.id)) return;
		if (visiting.has(plugin.id)) throw new Error(`Circular dependency detected: \`${[...visiting].join(` -> `) + " -> " + plugin.id}\``);
		visiting.add(plugin.id);
		const deps = plugin.dependencies || [];
		for (const dep of deps) {
			const depId = typeof dep === "string" ? dep : dep.id;
			const isOptional = typeof dep === "string" ? false : dep.optional || false;
			const depPlugin = pluginMap.get(depId);
			if (!depPlugin && !isOptional) throw new Error(`Missing required dependency: \`${depId}\` on \`${plugin.id}\``);
			if (depPlugin) visit(depPlugin);
		}
		visiting.delete(plugin.id);
		visited.add(plugin.id);
		sorted.push(plugin);
	}
	for (const plugin of plugins) visit(plugin);
	return sorted;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Resolve the arguments of a command, the way gunshi parses and renders them.
*
* The global options belong to no command definition, so they are merged into the arguments of the
* command that runs. An argument of the command shadows the global option of the same name, as it is
* written on the command line, and it shadows the same way by short name: a global option gives up its
* short name to an argument of the command that claims the same letter, and keeps its long name. Among
* the arguments of the command, the first one that declares a short name keeps it.
*
* NOTE(kazupon): this is not exported from the entry points. `@gunshi/plugin-completion` completes
* the arguments the same way with the copy in `@gunshi/shared`, and the tests of that copy pin it
* to the results of this one, so a change here has to be made there too.
*
* @param globalOptions - The global options that plugins registered with `addGlobalOption`
* @param args - The arguments that the command declares
* @param toKebab - Whether the command converts its names to kebab-case
* @param command - The name of the command, only for the one that runs: two of its arguments that are written
*   the same on the command line are reported. The other commands are resolved too, to route the command line,
*   and a mistake in one of them must not stop the one that runs.
* @returns The merged arguments
*/
function resolveCommandArgs(globalOptions, args, toKebab, command) {
	const own = Object.assign(create(), args);
	const optionNames = /* @__PURE__ */ new Map();
	const shortNames = /* @__PURE__ */ new Map();
	for (const [name, schema] of Object.entries(own)) {
		if (schema.type === "positional") continue;
		const optionName = resolveOptionName(name, schema, toKebab);
		if (command && optionNames.has(optionName)) throw new TypeError(`Arguments '${optionNames.get(optionName)}' and '${name}' of the command '${command}' are both '--${optionName}': rename one of them`);
		optionNames.set(optionName, name);
		if (!schema.short) continue;
		const taken = shortNames.get(schema.short);
		if (taken === void 0) {
			shortNames.set(schema.short, name);
			continue;
		}
		own[name] = {
			...schema,
			short: void 0
		};
		if (command) console.warn(`Short name '-${schema.short}' of the argument '${name}' of the command '${command}' is already used by '${taken}'. Argument '${name}' is used without it.`);
	}
	const resolved = create();
	for (const [name, schema] of globalOptions ?? []) {
		/**
		* NOTE(kazupon): `toKebab` can bring two different keys under one name on the command line, such as
		* `dryRun` and `dry-run`, and the command owns that name too, so the global option is left out. One
		* with the same key as an argument of the command is replaced where it is merged.
		*/
		if (optionNames.has(resolveOptionName(name, schema, toKebab)) && !Object.hasOwn(own, name)) continue;
		/**
		* NOTE(kazupon): a copy, because the schema is the one that the plugin registered, which every
		* command of the CLI shares. Only this command gives up the short name.
		*/
		resolved[name] = schema.short && shortNames.has(schema.short) ? {
			...schema,
			short: void 0
		} : schema;
	}
	return Object.assign(resolved, own);
}
/**
* Resolve the name that an option is written under on the command line.
*
* @param name - The key of the option
* @param schema - The schema of the option
* @param toKebab - Whether the command converts its names to kebab-case
* @returns The name, in kebab-case when `toKebab` asks for it
*/
function resolveOptionName(name, schema, toKebab) {
	return toKebab || schema.toKebab ? kebabnize(name) : name;
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Run the command.
*
* @typeParam G - A type extending {@linkcode GunshiParams} to specify the shape of command and cli options.
*
* @param argv - Command line arguments
* @param entry - A {@link Command | entry command}, an {@link CommandRunner | inline command runner}, or a {@link LazyCommand | lazily-loaded command}
* @param options - A {@link CliOptions | CLI options}
* @param plugins - An array of {@link Plugin | plugins} to be applied
* @param usageOnly - Whether to render the usage of the command instead of running it, which is what `generate` of `gunshi/generator` asks for
* @returns The string that the command returns, or the text of the help or of the version that the global options plugin prints, otherwise `undefined`. With {@link CliOptions.usageSilent}, that text is returned without being printed.
*/
async function cliCore(argv, entry, options, plugins, usageOnly = false) {
	const decorators = createDecorators();
	/**
	* NOTE(kazupon): the decorator goes on before any plugin, which makes it the outermost one, so
	* that the usage is rendered whatever the command declares and the runner is never reached.
	*/
	if (usageOnly) decorators.addCommandDecorator(usageOnlyDecorator());
	const entryCommand = createEntryCommand(entry);
	const initialSubCommands = createInitialSubCommands(options, entry, entryCommand);
	const pluginContext = createPluginContext(decorators, initialSubCommands);
	const resolvedPlugins = await applyPlugins(pluginContext, [...plugins, ...options.plugins || []]);
	const cliOptions = normalizeCliOptions(options, decorators, pluginContext, entryCommand);
	/**
	* NOTE(kazupon): a CLI whose user declares no sub-commands has no command tree of its own,
	* so a positional argument must not become a command name just because a plugin added a command.
	* The user can still opt out with an explicit `fallbackToEntry: false`.
	* An entry command without `run` has nothing to run with the argument: the commands that the plugins
	* add are the commands of the CLI, so an argument that is not one of them is reported, as when the
	* user declares them (#874). A lazy entry command and a runner given to `cli()` have something to run.
	*/
	if (initialSubCommands.size === 0 && cliOptions.subCommands.size > 0 && options.fallbackToEntry === void 0 && (typeof entry === "function" || entry.run != null)) cliOptions.fallbackToEntry = true;
	const tokens = parseArgs(argv);
	const routingOptions = Object.assign(create(), cliOptions, { subCommands: new Map(cliOptions.subCommands) });
	/**
	* NOTE(kazupon): an entry command without `run` only groups the sub-commands given to `cli()`, so its name leads
	* to them, as when it declares them itself. They are put under it in the tree of the routing only: a plugin that
	* walks the commands of the CLI would find each of them twice.
	*/
	if (initialSubCommands.size > 0 && typeof entryCommand === "object" && entryCommand.run == null && !entryCommand.subCommands) {
		const entryName = resolveEntryName(entryCommand);
		const subCommands = new Map(initialSubCommands);
		subCommands.delete(entryName);
		routingOptions.subCommands.set(entryName, Object.assign(create(), entryCommand, { subCommands }));
	}
	const selection = resolveCommandSelection(tokens, entry, routingOptions, pluginContext.globalOptions);
	const resolved = selection.context;
	const { commandName: name, command, callMode, commandPath, depth, levelSubCommands } = resolved;
	if (commandPath.length > 0) assertNoChildWithParentName(commandPath, routingOptions.subCommands);
	let targetCommand = command;
	let targetCommandName = name;
	let targetCallMode = callMode;
	let targetCommandPath = commandPath;
	let targetDepth = depth;
	let targetOmitted = resolved.omitted;
	let targetLevelSubCommands = levelSubCommands;
	const additionalValidationErrors = selection.error ? [selection.error] : [];
	if (!targetCommand) {
		if (!resolved.parentCommand || !resolved.unresolvedCommandName) throw new Error(`Command not found: ${name || ""}`);
		targetCommand = resolved.parentCommand;
		targetCommandName = resolved.parentCommandName;
		targetCommandPath = resolved.parentCommandPath || [];
		targetDepth = targetCommandPath.length;
		targetCallMode = targetDepth > 0 ? "subCommand" : "entry";
		targetOmitted = false;
		targetLevelSubCommands = resolved.parentSubCommands;
		additionalValidationErrors.push(createCommandNotFoundError(resolved));
	}
	if (targetLevelSubCommands && targetLevelSubCommands !== routingOptions.subCommands) cliOptions.subCommands = targetLevelSubCommands;
	/**
	* NOTE(kazupon): a lazy command is loaded before the arguments are parsed, so that the arguments of the
	* loaded command are used. An error of the loading, such as one that the loader throws, is thrown where the
	* command would run, after the decorators, as an error of `run` is (#885): the global options plugin prints a
	* `CommandError` with its exit code, and the failure as JSON with `--json`, and `onErrorCommand` sees it.
	* Until then, the definition given to `lazy` stands for the command, so that its arguments are parsed, and
	* `--help` prints its usage.
	*/
	let resolvedCommand;
	let loadFailure;
	if (isLazyCommand(targetCommand)) try {
		resolvedCommand = await resolveLazyCommand(targetCommand, targetCommandName, true);
	} catch (error) {
		loadFailure = { error };
		resolvedCommand = await resolveLazyCommand(targetCommand, targetCommandName);
	}
	else resolvedCommand = targetCommand;
	if (selection.error == null && isLazyCommand(targetCommand) && loadFailure === void 0) {
		const loaded = resolveCommandTreeFromPositionals(getRoutingPositionals(tokens, pluginContext.globalOptions, resolvedCommand), entry, routingOptions);
		if (!sameCommandPath(loaded.commandPath, targetCommandPath)) additionalValidationErrors.push(createLazySchemaMismatchError(targetCommandPath, loaded.commandPath));
	}
	const commandArgs = getCommandArgs(resolvedCommand);
	const args = resolveCommandArgs(pluginContext.globalOptions, commandArgs, resolvedCommand.toKebab, additionalValidationErrors.length === 0 ? resolvedCommand.name || targetCommandName || "(anonymous)" : void 0);
	/**
	* NOTE(kazupon): a plugin cannot tell on its own whether the global option it registered survived
	* the merge, so the core says which ones are in effect for this command (#745).
	*/
	cliOptions.globalOptions = resolveEffectiveGlobalOptions(pluginContext.globalOptions, commandArgs, args);
	const skipPositional = resolveSkipPositional(tokens, pluginContext.globalOptions, resolvedCommand, targetDepth);
	/**
	* NOTE(kazupon): a command with `passthrough` passes the arguments that it does not take on to another program,
	* so they are not errors. args-tokens tells which ones they are, as only the resolver knows which arguments the
	* options take as their values, and gives their indexes in `argv`, which keep them as they were given: a short
	* option group with an option that the command does not declare, such as `-qk`, is passed on whole. The
	* `passthrough` of the command is read once, so that the arguments and the mark for the plugins agree.
	*/
	const passthroughOfCommand = resolvedCommand.passthrough;
	const passthrough = isPassthrough(passthroughOfCommand);
	const diagnostic = selection.diagnostic === true;
	const { explicit, values, positionals, rest, error, passthroughIndices } = diagnostic ? {
		explicit: create(),
		values: create(),
		positionals: [],
		rest: [],
		error: void 0
	} : resolveArgs(args, tokens, {
		shortGrouping: true,
		toKebab: resolvedCommand.toKebab,
		skipPositional,
		passthrough
	});
	const validationError = mergeValidationErrors(error, [
		...additionalValidationErrors,
		...cliOptions.strict && !diagnostic && !passthrough ? createUnknownOptionErrors(findUnknownOptions(args, tokens, {
			toKebab: resolvedCommand.toKebab,
			suggestedValues: findSuggestedValues(args, argv, tokens, error, { toKebab: resolvedCommand.toKebab })
		})) : [],
		...cliOptions.strictPositionals && !diagnostic && !passthrough && additionalValidationErrors.length === 0 ? createUnexpectedPositionalErrors(findUnexpectedPositionals(args, positionals, skipPositional)) : []
	]);
	const commandContext = await createCommandContext({
		args,
		explicit,
		values,
		positionals,
		rest,
		passthrough: passthroughIndices?.map((index) => argv[index]) ?? [],
		argv,
		tokens,
		omitted: targetOmitted,
		callMode: targetCallMode,
		commandPath: targetCommandPath,
		command: resolvedCommand,
		extensions: getPluginExtensions(resolvedPlugins),
		validationError,
		cliOptions
	});
	markDeprecatedCommands(commandContext, collectDeprecatedCommands(routingOptions.subCommands, targetCommandPath, resolvedCommand));
	markPassthrough(commandContext, passthroughOfCommand);
	const reported = trackReported(commandContext);
	let fallbackRunner = NOOP$1;
	if (loadFailure !== void 0) {
		const { error } = loadFailure;
		fallbackRunner = () => {
			throw error;
		};
	} else if (resolvedCommand.run == null) {
		markWithoutRun(commandContext);
		/**
		* NOTE(kazupon): a command without `run` and without sub-commands has nothing to run, which is a
		* mistake in its definition, such as a `run` left out (#879). It throws a `TypeError` where the command
		* would run, after the decorators, so that `--help` still prints its usage. So does a lazy command whose
		* loader returns a command without `run` (#885). A command with sub-commands needs no runner, as before.
		* The sub-commands are the ones that the command line was resolved with: a lazy command is resolved before it
		* is loaded, so the ones that only the loaded command has are never found, and running nothing would hide it
		* (#1046).
		*/
		if (!targetLevelSubCommands) {
			const commandName = resolvedCommand.name || targetCommandName || "(anonymous)";
			const message = getCommandSubCommands(resolvedCommand) ? `The sub-commands of '${commandName}' are only in the command that its loader returns: give 'subCommands' to lazy()` : `'run' is required in command: ${commandName}`;
			fallbackRunner = () => {
				throw new TypeError(message);
			};
		}
	}
	try {
		return await executeCommand(resolvedCommand, commandContext, decorators.commandDecorators, fallbackRunner);
	} catch (error) {
		/**
		* NOTE(kazupon): a plugin that has reported the validation errors to the user marks them, as the
		* global options plugin does after it prints them to stderr and sets the exit code. They have been
		* dealt with, and `onErrorCommand` has seen them in `executeCommand`, so `cli()` ends without
		* rejecting. Errors that nobody reported, such as when the app renders the validation errors itself
		* or an error thrown by a command, reject as before.
		*/
		if (reported.has(error)) return;
		throw error;
	}
}
/**
* The key of the registry that maps the command context of a run to the set of the errors that a plugin
* has reported to the user during the run. The global options plugin uses the same registered symbol,
* since `gunshi` and the plugins bundle their own copies.
*/
const REPORTED = Symbol.for("gunshi.reported");
/**
* Prepare the set of the errors that a plugin reports to the user during a run. The set belongs to the
* command context of the run, so a report counts for this run only: not for a nested `cli()` in a hook,
* nor for a later run in which the same error is thrown again.
*
* @param ctx - The command context of the run
* @returns The set of the errors that have been reported during the run
*/
function trackReported(ctx) {
	const registry = globalThis;
	const reported = /* @__PURE__ */ new Set();
	(registry[REPORTED] ??= /* @__PURE__ */ new WeakMap()).set(ctx, reported);
	return reported;
}
/**
* The key of the registry of the command contexts whose command has no `run`. The global options plugin
* and the usage renderer plugin read it with `isWithoutRun` of `@gunshi/shared`, by the same registered
* symbol, since `gunshi` and the plugins bundle their own copies. Neither is in the public API.
*/
const WITHOUT_RUN = Symbol.for("gunshi.withoutRun");
/**
* Mark the command context of a run whose command has no `run`.
*
* NOTE(kazupon): the global options plugin prints the usage of a command that has sub-commands and no
* `run`, when it runs without a sub-command, as `--help` does. The plugin cannot tell it from the context,
* nor from the runner that it decorates, which the core always wraps, so the core tells it. The command
* is checked once it is loaded, so a lazy command whose loader returns a command without `run` is marked
* too. The registry is weak, and holds the context of this run only: a nested `cli()` in a hook has a
* context of its own.
*
* @param ctx - The command context of the run
*/
function markWithoutRun(ctx) {
	const registry = globalThis;
	(registry[WITHOUT_RUN] ??= /* @__PURE__ */ new WeakSet()).add(ctx);
}
/**
* The key of the registry of the deprecated commands on the path of a run. The global options plugin and the
* usage renderer plugin read it with `getDeprecatedCommands` of `@gunshi/shared`, by the same registered
* symbol, since `gunshi` and the plugins bundle their own copies. Neither is in the public API.
*/
const DEPRECATED_COMMANDS = Symbol.for("gunshi.deprecatedCommands");
/**
* Check whether the `deprecated` of a command or an argument marks it as deprecated.
*
* @param deprecated - The `deprecated` of a command or an argument
* @returns `true` for `true` or a text
*/
function isDeprecated(deprecated) {
	return deprecated === true || typeof deprecated === "string";
}
/**
* Collect the deprecated commands on the path of a run, root first.
*
* NOTE(kazupon): the command that runs is the loaded one, whose `deprecated` wins over the one of the definition
* given to `lazy`. The commands above it are the definitions of the tree, as the routing found them. The entry
* command is not on the path.
*
* @param root - The sub-commands at the top level
* @param commandPath - The names of the commands on the path
* @param resolvedCommand - The command that runs
* @returns The deprecated commands, with their paths
*/
function collectDeprecatedCommands(root, commandPath, resolvedCommand) {
	const marks = [];
	let level = root;
	for (const [index, name] of commandPath.entries()) {
		const last = index === commandPath.length - 1;
		const declared = level?.get(name);
		const command = last ? resolvedCommand : declared;
		if (command == null) break;
		if (isDeprecated(command.deprecated)) marks.push({
			commandPath: commandPath.slice(0, index + 1),
			deprecated: command.deprecated
		});
		level = declared == null ? void 0 : getCommandSubCommands(declared);
	}
	return marks;
}
/**
* Mark the command context of a run with the deprecated commands on its path.
*
* NOTE(kazupon): the context has the command that runs, and not the commands above it, such as the old name of a
* renamed group, so the core, which walks the path, tells the plugins which of them are deprecated. The global
* options plugin warns of them, and the usage renderer plugin says so in the help. The registry is weak, and
* holds the context of this run only.
*
* @param ctx - The command context of the run
* @param marks - The deprecated commands on the path
*/
function markDeprecatedCommands(ctx, marks) {
	if (marks.length === 0) return;
	const registry = globalThis;
	(registry[DEPRECATED_COMMANDS] ??= /* @__PURE__ */ new WeakMap()).set(ctx, marks);
}
/**
* The key of the registry of the command contexts whose command passes the arguments that it does not take on to
* another program, with its `passthrough`. The global options plugin and the usage renderer plugin read it with
* `getPassthrough` of `@gunshi/shared`, by the same registered symbol, since `gunshi` and the plugins bundle their
* own copies. Neither is in the public API.
*/
const PASSTHROUGH = Symbol.for("gunshi.passthrough");
/**
* Check whether the `passthrough` of a command makes it pass the arguments that it does not take on.
*
* @param passthrough - The `passthrough` of a command
* @returns `true` for `true` or a text
*/
function isPassthrough(passthrough) {
	return passthrough === true || typeof passthrough === "string";
}
/**
* Mark the command context of a run whose command passes the arguments that it does not take on, with its
* `passthrough`.
*
* NOTE(kazupon): the context has the arguments that the command passes on, and not whether it passes them on,
* which its help and the help as JSON tell even when there are none, so the core tells the plugins. The command is
* checked once it is loaded, so a lazy command is marked by the `passthrough` of the loaded command. The registry is
* weak, and holds the context of this run only.
*
* @param ctx - The command context of the run
* @param passthrough - The `passthrough` of the command that runs
*/
function markPassthrough(ctx, passthrough) {
	if (!isPassthrough(passthrough)) return;
	const registry = globalThis;
	(registry[PASSTHROUGH] ??= /* @__PURE__ */ new WeakMap()).set(ctx, passthrough);
}
/**
* Create the decorator that renders the usage of the command instead of running it.
*
* NOTE(kazupon): `generate()` of `gunshi/generator` asks the core for a usage. It used to ask by
* adding `-h` to the arguments, which made the answer depend on what the command calls its own
* arguments: a command that declares one named `help` takes the schema of the global option, and
* the usage was never rendered. A decorator is not an argument, so no command can take it away.
*
* @returns A {@linkcode CommandDecorator | command decorator} that renders the usage
*/
function usageOnlyDecorator() {
	return () => async (ctx) => {
		if (hasPriorityValidationError(ctx.validationError)) throw ctx.validationError;
		const buf = [];
		if (ctx.env.renderHeader != null) {
			const header = await ctx.env.renderHeader(ctx);
			if (header) buf.push(header);
		}
		if (ctx.env.renderUsage == null) return;
		const usage = await ctx.env.renderUsage(ctx);
		if (!usage) return;
		buf.push(usage);
		return buf.join("\n");
	};
}
async function applyPlugins(pluginContext, plugins) {
	const sortedPlugins = resolveDependencies(plugins);
	for (const plugin of sortedPlugins) try {
		/**
		* NOTE(kazupon):
		* strictly `Args` are not required for plugin installation.
		* because the strictly `Args` required by each plugin are unknown,
		* and the plugin side can not know what the user will specify.
		*/
		await plugin(pluginContext);
	} catch (error) {
		/**
		* NOTE(kazupon): a plugin that cannot be installed leaves the CLI without the options, the
		* commands and the decorators it was written to add, and the plugins behind it are not
		* installed either, while their context extensions are handed to the command all the same.
		* `resolveDependencies()` already ends the run for a circular or a missing dependency, so a
		* `setup` that throws ends it too, naming the plugin rather than leaving the failure to
		* surface somewhere else.
		*/
		throw new Error(`Failed to install the plugin \`${plugin.id}\``, { cause: error });
	}
	return sortedPlugins;
}
/**
* Resolve the global options that are in effect for the command being executed.
*
* A global option is in effect unless the command declares an argument of its own under the same
* name, which replaces it, or under another key that is written the same on the command line, which
* leaves it out of the merged arguments. The schema is taken from them, so it is the one in effect.
*
* @param globalOptions - The global options that plugins registered with `addGlobalOption`
* @param commandArgs - The arguments that the command declares
* @param args - The merged arguments
* @returns The global options in effect, keyed by name
*/
function resolveEffectiveGlobalOptions(globalOptions, commandArgs, args) {
	const effective = /* @__PURE__ */ new Map();
	for (const name of globalOptions.keys()) if (!Object.hasOwn(commandArgs, name) && Object.hasOwn(args, name)) effective.set(name, args[name]);
	return effective;
}
function getCommandArgs(cmd) {
	if (isLazyCommand(cmd)) return cmd.args || create();
	else if (typeof cmd === "object") return cmd.args || create();
	else return create();
}
const NEGATABLE_OPTION_PREFIX = "no-";
function findUnknownOptions(args, tokens, options) {
	const knownLongOptions = /* @__PURE__ */ new Set();
	const knownShortOptions = /* @__PURE__ */ new Set();
	const knownNegatableOptions = /* @__PURE__ */ new Set();
	const knownLongOptionCandidates = /* @__PURE__ */ new Set();
	const longOptionCandidates = [];
	function addLongOptionCandidate(name) {
		const candidate = `--${name}`;
		if (knownLongOptionCandidates.has(candidate)) return;
		knownLongOptionCandidates.add(candidate);
		longOptionCandidates.push(candidate);
	}
	for (const [name, schema] of Object.entries(args)) {
		if (schema.type === "positional") continue;
		const optionName = resolveOptionName(name, schema, options.toKebab);
		knownLongOptions.add(optionName);
		/**
		* NOTE(kazupon): a hidden option is still accepted, so it stays a known option. It is left out
		* of the candidates, which are what `@gunshi/plugin-suggestion` offers as "Did you mean". So is a
		* deprecated option, which the help leaves out too, and so is the negated form of either.
		*/
		const offered = !schema.hidden && !isDeprecated(schema.deprecated);
		if (offered) addLongOptionCandidate(optionName);
		if (schema.short) knownShortOptions.add(schema.short);
		if (schema.type === "boolean" && schema.negatable) {
			const negatableOptionName = `${NEGATABLE_OPTION_PREFIX}${optionName}`;
			knownNegatableOptions.add(negatableOptionName);
			if (offered) addLongOptionCandidate(negatableOptionName);
		}
	}
	const unknownOptions = [];
	for (const token of tokens) {
		if (token.kind === "option-terminator") break;
		if (token.kind !== "option" || !token.name || !token.rawName) continue;
		if (options.suggestedValues?.has(token.index)) continue;
		const isLongOption = token.rawName.startsWith("--");
		if (isLongOption) {
			if (knownLongOptions.has(token.name) || knownNegatableOptions.has(token.name)) continue;
		} else if (knownShortOptions.has(token.name)) continue;
		unknownOptions.push({
			rawName: token.rawName,
			name: token.name,
			candidates: isLongOption ? longOptionCandidates : []
		});
	}
	return unknownOptions;
}
/**
* Find the arguments that the errors of a missing value suggest as the values of their options, such as `-5` in
* `--port -5`: args-tokens reads `-5` as an option, and its error says to write `--port=-5`. Such an argument is
* not reported as an unknown option too.
*
* NOTE(kazupon): args-tokens suggests the argument right after an option that is given without a value, when the
* tokens of that argument are options that are not all declared and the option may take it as a value, and gives
* it in `values.next` of the error. An error without `next` suggests nothing, and its next argument is reported as
* before. The same argument elsewhere on the command line is reported too.
*
* @param args - The arguments of the command
* @param argv - The command line arguments, which the indexes of the tokens point into
* @param tokens - The tokens of the command line arguments
* @param error - The argument validation errors of args-tokens
* @param options - How the option names are written
* @returns The indexes of the suggested arguments
*/
function findSuggestedValues(args, argv, tokens, error, options) {
	const indexes = /* @__PURE__ */ new Set();
	for (const cause of error?.errors ?? []) {
		if (!isArgsValidationError$1(cause) || cause.code !== ArgsValidationErrorKeys.missingValue) continue;
		const { name, next } = cause.values;
		if (typeof name !== "string" || typeof next !== "string" || !Object.hasOwn(args, name)) continue;
		const schema = args[name];
		const optionName = resolveOptionName(name, schema, options.toKebab);
		for (const token of tokens) {
			if (token.kind !== "option" || !token.rawName || token.value !== void 0) continue;
			if ((token.rawName.startsWith("--") ? token.name === optionName : token.name === schema.short) && argv[token.index + 1] === next) indexes.add(token.index + 1);
		}
	}
	return indexes;
}
function createUnknownOptionErrors(unknownOptions) {
	return unknownOptions.map(({ rawName, name, candidates }) => {
		return new ArgsValidationError(`Unknown option: ${rawName}`, {
			code: ArgsValidationErrorKeys.unknownOption,
			values: {
				rawName,
				name,
				candidates
			}
		});
	});
}
/**
* Find the positional arguments that the command does not take: the ones after its command path that its
* positional arguments do not take. A positional argument with `multiple` takes all of them.
*
* NOTE(kazupon): args-tokens gives the positional arguments after the command path to the positional
* arguments of the command in the order they are declared, so the declared ones take the first of them,
* as many as they are, an optional one included, and the rest are left over.
*
* @param args - The arguments of the command
* @param positionals - The positional arguments, the command path included
* @param skipPositional - The index of the last command name in `positionals`
* @returns The positional arguments that are left over
*/
function findUnexpectedPositionals(args, positionals, skipPositional) {
	const declared = Object.values(args).filter((schema) => schema.type === "positional");
	if (declared.some((schema) => schema.multiple)) return [];
	return positionals.slice(skipPositional + 1 + declared.length);
}
function createUnexpectedPositionalErrors(positionals) {
	return positionals.map((rawName) => new ArgsValidationError(`Unexpected positional argument: ${rawName}`, {
		code: ArgsValidationErrorKeys.unexpectedPositional,
		values: { rawName }
	}));
}
function mergeValidationErrors(error, additionalErrors) {
	if (additionalErrors.length === 0) return error;
	return new AggregateError(error ? [...error.errors, ...additionalErrors] : additionalErrors, error?.message || additionalErrors[0]?.message);
}
/**
* Create the entry command that sub-commands and plugins can see.
* The user-provided entry is copied, so that marking it with `entry: true` does not mutate it.
*
* @param entryCmd - The entry that is passed to `cli`
* @returns The entry command marked with `entry: true`, or `undefined` if the entry is not a command
*/
function createEntryCommand(entryCmd) {
	if (isLazyCommand(entryCmd)) return Object.assign((...args) => entryCmd(...args), entryCmd, { entry: true });
	else if (typeof entryCmd === "object") return Object.assign(create(), entryCmd, { entry: true });
	else if (typeof entryCmd === "function") return {
		run: entryCmd,
		name: entryCmd.name || "(anonymous)",
		entry: true
	};
}
function createInitialSubCommands(options, entry, entryCommand) {
	const subCommands = new Map(getCommandSubCommands({ subCommands: options.subCommands }) ?? []);
	/**
	* NOTE(kazupon): `subCommands` works for any command definition, the entry included.
	* Without sub-commands in the options, the sub-commands of the entry are the top-level ones.
	*/
	if (!(subCommands.size > 0) && entryCommand) for (const [name, cmd] of getCommandSubCommands(entryCommand) ?? []) subCommands.set(name, cmd);
	if (subCommands.size > 0 && entryCommand) {
		const entryName = resolveEntryName(entryCommand);
		const declared = subCommands.get(entryName);
		/**
		* NOTE(kazupon): a name is the key of the translations and the examples of a command and of its row
		* in the help, so two commands cannot share it. The entry would replace the other command here.
		*/
		if (declared && isAnotherCommand(declared, entry)) throw new TypeError(`Sub-command '${entryName}' has the same name as the entry command: rename one of them`);
		subCommands.set(entryName, entryCommand);
	}
	return subCommands;
}
/**
* Check whether a command that is declared under a name is certainly another command than the one
* that has the name, so that a CLI that works is not rejected for what cannot be told:
*
* - a copy shares what the command runs and declares, such as the one that `withI18nResource()` makes
* - a runner declares no name: it goes by the name of its function, which a minifier changes
* - a loader, or a lazy command next to a command object, may load that same command
* - a command marked as an entry is the entry of another `cli()`, given with its environment
*
* @param declared - The command that is declared under the name
* @param command - The command that has the name
* @returns `true` if they are different commands
*/
function isAnotherCommand(declared, command) {
	if (declared === command || declared.entry || typeof declared !== typeof command) return false;
	if (typeof declared === "function" && !(isLazyCommand(declared) && isLazyCommand(command))) return false;
	if (typeof declared !== "function" && typeof declared !== "object") return false;
	const [a, b] = [declared, command];
	return a.run !== b.run || a.commandName !== b.commandName || a.description !== b.description || a.args !== b.args || a.examples !== b.examples || a.toKebab !== b.toKebab || a.internal !== b.internal || a.aliases !== b.aliases || a.deprecated !== b.deprecated || a.passthrough !== b.passthrough || a.rendering !== b.rendering || a.subCommands !== b.subCommands;
}
/**
* Reject a sub-command that has the name of the command it belongs to, on the path of the command line.
*
* NOTE(kazupon): only the path is checked, as walking every command would cost each startup. The names
* of the top level are checked with the entry command in {@linkcode createInitialSubCommands}.
*
* @param commandPath - The names of the commands on the path
* @param subCommands - The top-level sub-commands
*/
function assertNoChildWithParentName(commandPath, subCommands) {
	let level = subCommands;
	for (const name of commandPath) {
		const command = level?.get(name);
		level = command && getCommandSubCommands(command);
		const child = level?.get(name);
		if (command && child && isAnotherCommand(child, command)) throw new TypeError(`Sub-command '${name}' has the same name as its parent command: rename one of them`);
	}
}
function normalizeCliOptions(options, decorators, pluginContext, entryCommand) {
	const subCommands = new Map(pluginContext.subCommands);
	const resolvedOptions = Object.assign(create(), CLI_OPTIONS_DEFAULT, options);
	/**
	* NOTE(kazupon): an option that is `undefined` counts as not given, and keeps its default, so that
	* `{ strict: isLegacy ? false : undefined }` leaves `strict` on. Only the options that are given are
	* looked at, since this runs at every startup.
	*/
	for (const key in options) if (options[key] === void 0) resolvedOptions[key] = CLI_OPTIONS_DEFAULT[key];
	/**
	* NOTE(kazupon): the entry command is part of `subCommands` only when the user passes sub-commands,
	* so it is exposed on its own for the plugins that add commands to a CLI without sub-commands.
	*/
	resolvedOptions.subCommands = subCommands;
	resolvedOptions.entryCommand = entryCommand;
	if (resolvedOptions.renderHeader === void 0) resolvedOptions.renderHeader = decorators.getHeaderRenderer();
	if (resolvedOptions.renderUsage === void 0) resolvedOptions.renderUsage = decorators.getUsageRenderer();
	if (resolvedOptions.renderValidationErrors === void 0) resolvedOptions.renderValidationErrors = decorators.getValidationErrorsRenderer();
	return resolvedOptions;
}
function getPositionalTokens(tokens) {
	const positionals = [];
	for (const token of tokens) {
		if (token.kind === "option-terminator") break;
		if (token.kind === "positional" && token.value) positionals.push(token.value);
	}
	return positionals;
}
function resolveCommandTree(tokens, entry, options) {
	return resolveCommandTreeFromPositionals(getPositionalTokens(tokens), entry, options);
}
function resolveCommandTreeFromPositionals(positionals, entry, options) {
	function resolveAsEntry() {
		if (typeof entry === "function") {
			if (isLazyCommand(entry)) return {
				commandName: resolveEntryName(entry),
				command: entry,
				callMode: "entry",
				commandPath: [],
				depth: 0,
				omitted: options.subCommands.size > 0 && !positionals[0],
				levelSubCommands: options.subCommands.size > 0 ? options.subCommands : void 0
			};
			else return {
				command: {
					run: entry,
					entry: true
				},
				callMode: "entry",
				commandPath: [],
				depth: 0,
				omitted: options.subCommands.size > 0 && !positionals[0],
				levelSubCommands: options.subCommands.size > 0 ? options.subCommands : void 0
			};
		} else if (typeof entry === "object") return {
			commandName: resolveEntryName(entry),
			command: entry,
			callMode: "entry",
			commandPath: [],
			depth: 0,
			omitted: options.subCommands.size > 0 && !positionals[0],
			levelSubCommands: options.subCommands.size > 0 ? options.subCommands : void 0
		};
		else return {
			callMode: "unexpected",
			commandPath: [],
			depth: 0,
			omitted: false,
			levelSubCommands: void 0
		};
	}
	if (positionals.length === 0 || options.subCommands.size === 0) return resolveAsEntry();
	let currentSubCommands = options.subCommands;
	let resolvedCommand;
	let resolvedName;
	const commandPath = [];
	let depth = 0;
	for (let i = 0; i < positionals.length; i++) {
		const token = positionals[i];
		const found = findSubCommand(currentSubCommands, token);
		if (found == null) {
			if (depth === 0) {
				if (options.fallbackToEntry) return resolveAsEntry();
				const parent = resolveAsEntry();
				return {
					commandName: token,
					callMode: "unexpected",
					commandPath: [],
					depth: 0,
					omitted: false,
					levelSubCommands: void 0,
					unresolvedCommandName: token,
					parentCommand: parent.command,
					parentCommandName: parent.commandName,
					parentCommandPath: [],
					parentSubCommands: options.subCommands
				};
			}
			return {
				commandName: token,
				callMode: "unexpected",
				commandPath: [...commandPath],
				depth,
				omitted: false,
				levelSubCommands: void 0,
				unresolvedCommandName: token,
				parentCommand: resolvedCommand,
				parentCommandName: resolvedName,
				parentCommandPath: [...commandPath],
				parentSubCommands: currentSubCommands
			};
		}
		const [key, cmd] = found;
		let resolved = cmd;
		if (typeof cmd === "function" && cmd.commandName == null) resolved = Object.assign((...args) => cmd(...args), cmd, { commandName: key });
		else if (typeof cmd === "object" && cmd.name == null) resolved = Object.assign(create(), cmd, { name: key });
		resolvedCommand = resolved;
		resolvedName = key;
		commandPath.push(key);
		depth++;
		const nestedSubCommands = getCommandSubCommands(cmd);
		if (nestedSubCommands && nestedSubCommands.size > 0) currentSubCommands = nestedSubCommands;
		else break;
	}
	if (!resolvedCommand) return resolveAsEntry();
	const resolvedSubCommands = getCommandSubCommands(resolvedCommand);
	const omitted = resolvedSubCommands != null && resolvedSubCommands.size > 0;
	let levelSubCommands;
	if (omitted && resolvedSubCommands) {
		levelSubCommands = new Map(resolvedSubCommands);
		let entryCopy;
		if (typeof resolvedCommand === "function") entryCopy = Object.assign((...args) => resolvedCommand(...args), resolvedCommand, { entry: true });
		else entryCopy = Object.assign(create(), resolvedCommand, { entry: true });
		levelSubCommands.set(resolvedName || resolveEntryName(entryCopy), entryCopy);
	}
	return {
		commandName: resolvedName,
		command: resolvedCommand,
		callMode: depth > 0 ? "subCommand" : "entry",
		commandPath,
		depth,
		omitted,
		levelSubCommands
	};
}
/**
* Select a command while accounting for option values that args-tokens removes during resolution.
*
* The routing pass deliberately projects each candidate's schemas down to the metadata needed to
* classify tokens. It never copies `parse`, defaults, required checks, or other user code. A
* candidate is accepted only when routing its own declaration reaches the same Map-key path in the
* declaration tree.
*
* @param tokens - Tokenized command-line arguments
* @param entry - Entry command definition or runner
* @param options - Internal CLI options with the declared sub-command tree
* @param globalOptions - Global option schemas used during candidate classification
* @returns The selected command context or a diagnostic resolution error
*/
function resolveCommandSelection(tokens, entry, options, globalOptions) {
	const rawPositionals = getPositionalTokens(tokens);
	const legacy = resolveCommandTree(tokens, entry, options);
	if (!tokens.some((token) => token.kind === "option")) return { context: legacy };
	const candidates = collectRoutingCandidates(rawPositionals, options.subCommands);
	const evaluations = candidates.map((candidate) => evaluateRoutingCandidate(candidate));
	const validExplicit = evaluations.filter((evaluation) => evaluation.result.command != null && evaluation.result.unresolvedCommandName == null && sameCommandPath(evaluation.result.commandPath, evaluation.path) && evaluation.path.length > 0);
	if (legacy.command != null && legacy.unresolvedCommandName == null && legacy.commandPath.length > 0) {
		const legacyMatch = validExplicit.find((evaluation) => sameCommandPath(evaluation.path, legacy.commandPath));
		if (legacyMatch) return { context: legacyMatch.result };
	}
	if (validExplicit.length === 1) return { context: validExplicit[0].result };
	if (validExplicit.length > 1) return createCommandResolutionResult(options, entry, CommandResolutionErrorKeys.ambiguous, validExplicit.map((evaluation) => evaluation.path));
	const entryEvaluation = evaluateRoutingCandidate({
		path: [],
		command: getEntryRoutingCommand(entry, options)
	});
	if (entryEvaluation.result.command != null && entryEvaluation.result.unresolvedCommandName == null && entryEvaluation.result.commandPath.length === 0) return { context: entryEvaluation.result };
	const failures = evaluations.filter((evaluation) => {
		const { result } = evaluation;
		if (!result.unresolvedCommandName) return false;
		const parentPath = result.parentCommandPath || [];
		return isPathPrefix(evaluation.path, parentPath);
	}).map((evaluation) => evaluation.result);
	if (entryEvaluation.result.unresolvedCommandName) failures.push(entryEvaluation.result);
	const deepestFailures = selectDeepestFailures(failures);
	if (deepestFailures.length === 1) return { context: deepestFailures[0] };
	if (deepestFailures.length > 1) {
		const paths = deepestFailures.map((result) => result.parentCommandPath || []);
		return createCommandResolutionResult(options, entry, CommandResolutionErrorKeys.ambiguous, paths);
	}
	return createCommandResolutionResult(options, entry, CommandResolutionErrorKeys.inconsistentOptions, candidates.map((candidate) => candidate.path));
	function evaluateRoutingCandidate(candidate) {
		const positionals = getRoutingPositionals(tokens, globalOptions, candidate.command);
		return {
			...candidate,
			positionals,
			result: resolveCommandTreeFromPositionals(positionals, entry, options)
		};
	}
}
function collectRoutingCandidates(rawPositionals, root) {
	const candidates = [];
	const seen = /* @__PURE__ */ new Set();
	function collect(commands, offset, parentPath) {
		for (let index = offset; index < rawPositionals.length; index++) {
			const found = findSubCommand(commands, rawPositionals[index]);
			if (found == null) continue;
			const [name, command] = found;
			const path = [...parentPath, name];
			const key = JSON.stringify(path);
			const normalized = normalizeCommandReference(command, name);
			if (!seen.has(key)) {
				seen.add(key);
				candidates.push({
					path,
					command: normalized
				});
			}
			const nested = getCommandSubCommands(normalized);
			if (nested && nested.size > 0) collect(nested, index + 1, path);
		}
	}
	collect(root, 0, []);
	return candidates;
}
/**
* Find the sub-command that a word of the command line names: the sub-command whose name is the word, or else the
* one that has the word among its {@linkcode Command.aliases | aliases}.
*
* NOTE(kazupon): a name wins over an alias, so that an alias never hides a sub-command. A lazy command has the
* aliases of its definition, as it is not loaded yet. Two sub-commands that give the same alias are a mistake in
* their definitions, which is thrown as a `TypeError`, as a name given twice in an array of `subCommands` is.
*
* @param commands - The sub-commands of a level, by their names
* @param word - The word of the command line
* @returns The name of the sub-command and the sub-command, or `undefined` when no sub-command is named so
*/
function findSubCommand(commands, word) {
	const command = commands.get(word);
	if (command != null) return [word, command];
	let found;
	for (const [name, candidate] of commands) {
		const aliases = candidate.aliases;
		if (!Array.isArray(aliases) || !aliases.includes(word)) continue;
		if (found) throw new TypeError(`Alias '${word}' is given to more than one command: '${found[0]}' and '${name}'`);
		found = [name, candidate];
	}
	return found;
}
function normalizeCommandReference(command, name) {
	if (typeof command === "function" && command.commandName == null) return Object.assign((...args) => command(...args), command, { commandName: name });
	if (typeof command === "object" && command.name == null) return Object.assign(create(), command, { name });
	return command;
}
function getEntryRoutingCommand(entry, options) {
	if (options.entryCommand) return options.entryCommand;
	if (typeof entry === "function" && !isLazyCommand(entry)) return {
		run: entry,
		entry: true
	};
	return entry;
}
function getRoutingPositionals(tokens, globalOptions, command) {
	/**
	* NOTE(kazupon): an empty argument is never a command name. `getPositionalTokens()` skips it when it
	* collects the candidates, and the routing of each candidate must skip it too; otherwise the routing
	* looks for a sub-command named `''`, and fails with `inconsistent-options` (#781).
	*/
	return readPositionals(tokens, globalOptions, command).filter((value) => value !== "");
}
/**
* Read the positional arguments as `resolveArgs()` reads them for a command, empty ones included.
*
* The schemas are projected down to the metadata that classifies the tokens, so no code of the user,
* such as `parse`, runs.
*
* @param tokens - Tokenized command-line arguments
* @param globalOptions - Global option schemas
* @param command - The command whose arguments classify the tokens
* @returns The positional arguments, in the order that `skipPositional` of args-tokens counts them
*/
function readPositionals(tokens, globalOptions, command) {
	const effective = resolveCommandArgs(globalOptions, getCommandArgs(command), command.toKebab);
	const routingArgs = create();
	for (const [name, schema] of Object.entries(effective)) {
		if (schema.type === "positional") continue;
		routingArgs[name] = {
			type: schema.type === "boolean" ? "boolean" : "string",
			short: schema.short,
			negatable: schema.negatable,
			toKebab: schema.toKebab
		};
	}
	return resolveArgs(routingArgs, tokens, {
		shortGrouping: true,
		toKebab: command.toKebab
	}).positionals;
}
/**
* Resolve `skipPositional` of args-tokens: the index of the last positional argument to skip.
*
* NOTE(kazupon): the command names are the first positional arguments that are not empty, and the
* last one is at `depth - 1` only when no empty argument comes before it. `skipPositional` counts every
* positional argument, the empty ones too, so `app '' build x` gave `build` to the first positional
* argument of `build` (#793). The index is found in the reading of `resolveArgs()`, in which the values
* of the options are already taken out, so that an empty value of an option is not counted.
*
* @param tokens - Tokenized command-line arguments
* @param globalOptions - Global option schemas
* @param command - The command whose arguments are resolved
* @param depth - The number of command names
* @returns The index of the last command name among the positional arguments, or `-1` for the entry
*/
function resolveSkipPositional(tokens, globalOptions, command, depth) {
	if (depth === 0) return -1;
	if (!tokens.some((token) => token.kind === "positional" && token.value === "")) return depth - 1;
	let names = 0;
	for (const [index, value] of readPositionals(tokens, globalOptions, command).entries()) {
		if (value === "") continue;
		names++;
		if (names === depth) return index;
	}
	return depth - 1;
}
function sameCommandPath(left, right) {
	return left.length === right.length && left.every((name, index) => name === right[index]);
}
function isPathPrefix(prefix, path) {
	return prefix.length <= path.length && prefix.every((name, index) => name === path[index]);
}
function selectDeepestFailures(failures) {
	const unique = /* @__PURE__ */ new Map();
	for (const failure of failures) {
		const path = failure.parentCommandPath || [];
		const key = JSON.stringify(path);
		unique.set(key, failure);
	}
	const deepest = Math.max(-1, ...[...unique.values()].map((failure) => (failure.parentCommandPath || []).length));
	return [...unique.values()].filter((failure) => (failure.parentCommandPath || []).length === deepest);
}
function createCommandResolutionResult(options, entry, code, candidatePaths) {
	const normalizedPaths = candidatePaths.map((path) => [...path]);
	const commandPath = commonCommandPath(normalizedPaths);
	const parent = resolveCommandTreeFromPositionals(commandPath, entry, options);
	const command = createDiagnosticCommand(parent.command, commandPath.at(-1));
	const context = {
		...parent,
		command,
		commandPath,
		depth: commandPath.length,
		commandName: parent.commandName || commandPath.at(-1),
		callMode: commandPath.length > 0 ? "subCommand" : "entry",
		omitted: false
	};
	const formattedPaths = normalizedPaths.map((path) => path.join(" ")).join(", ");
	const formattedPath = commandPath.join(" ");
	const values = {
		commandPath: formattedPath,
		candidatePaths: formattedPaths,
		candidates: formattedPaths
	};
	return {
		context,
		error: new CommandResolutionError(createCommandResolutionMessage(code, formattedPath, formattedPaths), {
			code,
			values,
			commandPath,
			candidatePaths: normalizedPaths
		}),
		diagnostic: true
	};
}
function commonCommandPath(paths) {
	if (paths.length === 0) return [];
	const common = [...paths[0]];
	for (const path of paths.slice(1)) {
		let length = 0;
		while (length < common.length && length < path.length && common[length] === path[length]) length++;
		common.length = length;
	}
	return common;
}
function createDiagnosticCommand(command, name) {
	if (typeof command === "function") return Object.assign(create(), command, {
		name: command.commandName || name,
		run: void 0
	});
	return Object.assign(create(), command || {}, {
		name: command?.name || name,
		run: void 0
	});
}
function createCommandResolutionMessage(code, commandPath, candidatePaths) {
	switch (code) {
		case CommandResolutionErrorKeys.ambiguous: return `Ambiguous command resolution. Move options after the command name: ${candidatePaths}`;
		case CommandResolutionErrorKeys.lazySchemaMismatch: return `Lazy command schema mismatch at ${commandPath}. Declare leading options in the lazy definition or move options after the command name.`;
		default: return "The options do not identify a consistent command. Move options after the command name.";
	}
}
function createLazySchemaMismatchError(commandPath, loadedPath) {
	const expected = [...commandPath];
	const actual = [...loadedPath];
	return new CommandResolutionError(`Lazy command schema mismatch at ${expected.join(" ")}. Declare leading options in the lazy definition or move options after the command name.`, {
		code: CommandResolutionErrorKeys.lazySchemaMismatch,
		values: {
			commandPath: expected.join(" "),
			loadedCommandPath: actual.join(" ")
		},
		commandPath: expected,
		candidatePaths: [expected, actual]
	});
}
function createCommandNotFoundError(resolved) {
	const commandName = resolved.unresolvedCommandName || resolved.commandName || "";
	return new CommandNotFoundError(`Command not found: ${commandName}`, {
		code: CommandNotFoundErrorKeys.notFound,
		values: { commandName },
		commandName,
		/**
		* NOTE(kazupon): the candidates are what `@gunshi/plugin-suggestion` offers as "Did you mean". An internal
		* command is left out of them, as the help, shell completion and the help as JSON leave it out: it still
		* runs when it is typed, but nothing shows it to the user. So is a deprecated command, whose replacement is
		* what to offer. So is an entry command without a name, which has no name to type.
		*/
		candidates: [...resolved.parentSubCommands || []].filter(([name, command]) => name !== "(anonymous)" && !command.internal && !isDeprecated(command.deprecated)).map(([name]) => name),
		commandPath: resolved.parentCommandPath || []
	});
}
function resolveEntryName(entry) {
	return isLazyCommand(entry) ? entry.commandName || "(anonymous)" : entry.name || "(anonymous)";
}
function getPluginExtensions(plugins) {
	const extensions = create();
	for (const plugin of plugins) if (plugin.extension) {
		const key = plugin.id;
		if (extensions[key]) console.warn(`Plugin "${key}" is already installed. Ignore it for command context extending.`);
		else extensions[key] = plugin.extension;
	}
	return extensions;
}
async function executeCommand(cmd, ctx, decorators, fallbackRunner = NOOP$1) {
	const commandRunner = cmd.run || fallbackRunner;
	const baseRunner = (ctx) => {
		if (hasPriorityValidationError(ctx.validationError)) throw ctx.validationError;
		return commandRunner(ctx);
	};
	const decoratedRunner = decorators.reduceRight((runner, decorator) => decorator(runner), baseRunner);
	try {
		if (ctx.env.onBeforeCommand) await ctx.env.onBeforeCommand(ctx);
		const result = await decoratedRunner(ctx);
		if (ctx.env.onAfterCommand) await ctx.env.onAfterCommand(ctx, typeof result === "string" ? result : void 0);
		return typeof result === "string" ? result : void 0;
	} catch (error) {
		if (ctx.env.onErrorCommand) try {
			await ctx.env.onErrorCommand(ctx, error);
		} catch (hookError) {
			console.error("Error in onErrorCommand hook:", hookError);
		}
		throw error;
	}
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Run the command.
*
* @typeParam G - A type extending {@linkcode GunshiParams} to specify the shape of command and cli options.
*
* @param args - Command line arguments
* @param entry - A {@link Command | entry command}, an {@link CommandRunner | inline command runner}, or a {@link LazyCommand | lazily-loaded command}
* @param options - A {@link CliOptions | CLI options}
* @returns The string that the command returns, or the text of the help or of the version that the global options plugin prints, otherwise `undefined`. With {@linkcode CliOptions.usageSilent}, that text is returned without being printed.
* It is also `undefined` when the arguments fail validation and the errors are reported to stderr (see {@linkcode CliOptions.renderValidationErrors}).
*/
async function cli(args, entry, options = {}) {
	return cliCore(args, entry, options, createBuiltInPlugins());
}
function createBuiltInPlugins() {
	return [global$1(), renderer()];
}
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* Define a {@link Command | command}.
*
* @typeParam G - A {@link GunshiParamsConstraint} type
*
* @param definition - A {@link Command | command} definition
* @returns A defined {@link Command | command}
*/
function define(definition) {
	return definition;
}
// node_modules/.pnpm/gunshi@1.0.0/node_modules/gunshi/lib/index.js
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
/**
* @author kazuya kawaguchi (a.k.a. kazupon)
* @license MIT
*/
// node_modules/.pnpm/ts-utility-kit@2.1.2/node_modules/ts-utility-kit/dist/result/index.js
const basic$1 = {
	RESULT_OK: "ok",
	RESULT_NG: "ng"
};
/**
* Creates a successful `Result` from a value.
*
* @template T Type of the success value.
* @param value Non-nullable success value to store in the `Result`.
* @returns A `Result<T, never>` representing success.
*/
function createOk(value) {
	return {
		kind: basic$1.RESULT_OK,
		value
	};
}
/**
* Creates a failed `Result` from an error value.
*
* @template E Type of the error value.
* @param err Non-nullable error value to store in the `Result`.
* @returns A `Result<never, E>` representing failure.
*/
function createErr(err) {
	return {
		kind: basic$1.RESULT_NG,
		err
	};
}
/**
* Type guard that checks whether a `Result` is successful.
*
* @template T Type of the success value.
* @template E Type of the error value.
* @param result `Result` value to inspect.
* @returns `true` when the result is successful, allowing safe access to `value`.
*/
function isOk(result) {
	return result.kind === basic$1.RESULT_OK;
}
/**
* Type guard that checks whether a `Result` is failed.
*
* @template T Type of the success value.
* @template E Type of the error value.
* @param result `Result` value to inspect.
* @returns `true` when the result is failed, allowing safe access to `err`.
*/
function isErr(result) {
	return result.kind === basic$1.RESULT_NG;
}
/**
* Shared instance used for successful operations with no return value.
*/
const UNIT = Object.freeze({ _unit: Symbol("UNIT_SYMBOL") });
/**
* Executes an async void function and converts its outcome into `Result`.
*
* @template E Type of the failure value.
* @param options Configuration containing the function, error mapper, and cleanup callback.
* @param options.fn Async function to execute.
* @param options.err Mapper that converts a thrown value into a failed `Result`.
* @param options.finalFn Cleanup callback that always runs after execution.
* @returns A `Promise<Result<Unit, E>>` containing `UNIT` on success or the mapped error on failure.
*/
async function checkPromiseVoid({ fn, err, finalFn = () => {} }) {
	try {
		await fn();
		return createOk(UNIT);
	} catch (e) {
		return err(e);
	} finally {
		finalFn();
	}
}
/**
* Executes a synchronous function and converts its return value or thrown error into `Result`.
*
* @template T Type of the success value.
* @template E Type of the failure value.
* @param options Configuration containing the function, error mapper, and cleanup callback.
* @param options.fn Synchronous function to execute. Must return a non-nullable value.
* @param options.err Mapper that converts a thrown value into a failed `Result`.
* @param options.finalFn Cleanup callback that always runs after execution.
* @returns A `Result<T, E>` containing the return value on success or the mapped error on failure.
*/
function checkResultReturn({ fn, err, finalFn = () => {} }) {
	try {
		return createOk(fn());
	} catch (e) {
		return err(e);
	} finally {
		finalFn();
	}
}
/**
* Executes a synchronous void function and converts its outcome into `Result`.
*
* @template E Type of the failure value.
* @param options Configuration containing the function, error mapper, and cleanup callback.
* @param options.fn Synchronous function to execute.
* @param options.err Mapper that converts a thrown value into a failed `Result`.
* @param options.finalFn Cleanup callback that always runs after execution.
* @returns A `Result<Unit, E>` containing `UNIT` on success or the mapped error on failure.
*/
function checkResultVoid({ fn, err, finalFn = () => {} }) {
	try {
		fn();
		return createOk(UNIT);
	} catch (e) {
		return err(e);
	} finally {
		finalFn();
	}
}
/**
* Executes an async function and converts its resolved value or thrown error into `Result`.
*
* @template T Type of the success value.
* @template E Type of the failure value.
* @param options Configuration containing the function, error mapper, and cleanup callback.
* @param options.fn Async function to execute. Must resolve to a non-nullable value.
* @param options.err Mapper that converts a thrown value into a failed `Result`.
* @param options.finalFn Cleanup callback that always runs after execution.
* @returns A `Promise<Result<T, E>>` containing the resolved value on success or the mapped error on failure.
*/
async function checkPromiseReturn({ fn, err, finalFn = () => {} }) {
	try {
		return createOk(await fn());
	} catch (e) {
		return err(e);
	} finally {
		finalFn();
	}
}
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/array.js
var require_array = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.splitWhen = exports.flatten = void 0;
	function flatten(items) {
		return items.reduce((collection, item) => [].concat(collection, item), []);
	}
	exports.flatten = flatten;
	function splitWhen(items, predicate) {
		const result = [[]];
		let groupIndex = 0;
		for (const item of items) if (predicate(item)) {
			groupIndex++;
			result[groupIndex] = [];
		} else result[groupIndex].push(item);
		return result;
	}
	exports.splitWhen = splitWhen;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/errno.js
var require_errno = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isEnoentCodeError = void 0;
	function isEnoentCodeError(error) {
		return error.code === "ENOENT";
	}
	exports.isEnoentCodeError = isEnoentCodeError;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/fs.js
var require_fs$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.createDirentFromStats = void 0;
	var DirentFromStats = class {
		constructor(name, stats) {
			this.name = name;
			this.isBlockDevice = stats.isBlockDevice.bind(stats);
			this.isCharacterDevice = stats.isCharacterDevice.bind(stats);
			this.isDirectory = stats.isDirectory.bind(stats);
			this.isFIFO = stats.isFIFO.bind(stats);
			this.isFile = stats.isFile.bind(stats);
			this.isSocket = stats.isSocket.bind(stats);
			this.isSymbolicLink = stats.isSymbolicLink.bind(stats);
		}
	};
	function createDirentFromStats(name, stats) {
		return new DirentFromStats(name, stats);
	}
	exports.createDirentFromStats = createDirentFromStats;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/path.js
var require_path = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.convertPosixPathToPattern = exports.convertWindowsPathToPattern = exports.convertPathToPattern = exports.escapePosixPath = exports.escapeWindowsPath = exports.escape = exports.removeLeadingDotSegment = exports.makeAbsolute = exports.unixify = void 0;
	const os = __require("os");
	const path = __require("path");
	const IS_WINDOWS_PLATFORM = os.platform() === "win32";
	const LEADING_DOT_SEGMENT_CHARACTERS_COUNT = 2;
	/**
	* All non-escaped special characters.
	* Posix: ()*?[]{|}, !+@ before (, ! at the beginning, \\ before non-special characters.
	* Windows: (){}[], !+@ before (, ! at the beginning.
	*/
	const POSIX_UNESCAPED_GLOB_SYMBOLS_RE = /(\\?)([()*?[\]{|}]|^!|[!+@](?=\()|\\(?![!()*+?@[\]{|}]))/g;
	const WINDOWS_UNESCAPED_GLOB_SYMBOLS_RE = /(\\?)([()[\]{}]|^!|[!+@](?=\())/g;
	/**
	* The device path (\\.\ or \\?\).
	* https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats#dos-device-paths
	*/
	const DOS_DEVICE_PATH_RE = /^\\\\([.?])/;
	/**
	* All backslashes except those escaping special characters.
	* Windows: !()+@{}
	* https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file#naming-conventions
	*/
	const WINDOWS_BACKSLASHES_RE = /\\(?![!()+@[\]{}])/g;
	/**
	* Designed to work only with simple paths: `dir\\file`.
	*/
	function unixify(filepath) {
		return filepath.replace(/\\/g, "/");
	}
	exports.unixify = unixify;
	function makeAbsolute(cwd, filepath) {
		return path.resolve(cwd, filepath);
	}
	exports.makeAbsolute = makeAbsolute;
	function removeLeadingDotSegment(entry) {
		if (entry.charAt(0) === ".") {
			const secondCharactery = entry.charAt(1);
			if (secondCharactery === "/" || secondCharactery === "\\") return entry.slice(LEADING_DOT_SEGMENT_CHARACTERS_COUNT);
		}
		return entry;
	}
	exports.removeLeadingDotSegment = removeLeadingDotSegment;
	exports.escape = IS_WINDOWS_PLATFORM ? escapeWindowsPath : escapePosixPath;
	function escapeWindowsPath(pattern) {
		return pattern.replace(WINDOWS_UNESCAPED_GLOB_SYMBOLS_RE, "\\$2");
	}
	exports.escapeWindowsPath = escapeWindowsPath;
	function escapePosixPath(pattern) {
		return pattern.replace(POSIX_UNESCAPED_GLOB_SYMBOLS_RE, "\\$2");
	}
	exports.escapePosixPath = escapePosixPath;
	exports.convertPathToPattern = IS_WINDOWS_PLATFORM ? convertWindowsPathToPattern : convertPosixPathToPattern;
	function convertWindowsPathToPattern(filepath) {
		return escapeWindowsPath(filepath).replace(DOS_DEVICE_PATH_RE, "//$1").replace(WINDOWS_BACKSLASHES_RE, "/");
	}
	exports.convertWindowsPathToPattern = convertWindowsPathToPattern;
	function convertPosixPathToPattern(filepath) {
		return escapePosixPath(filepath);
	}
	exports.convertPosixPathToPattern = convertPosixPathToPattern;
}));
// node_modules/.pnpm/is-extglob@2.1.1/node_modules/is-extglob/index.js
var require_is_extglob = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/*!
	* is-extglob <https://github.com/jonschlinkert/is-extglob>
	*
	* Copyright (c) 2014-2016, Jon Schlinkert.
	* Licensed under the MIT License.
	*/
	module.exports = function isExtglob(str) {
		if (typeof str !== "string" || str === "") return false;
		var match;
		while (match = /(\\).|([@?!+*]\(.*\))/g.exec(str)) {
			if (match[2]) return true;
			str = str.slice(match.index + match[0].length);
		}
		return false;
	};
}));
// node_modules/.pnpm/is-glob@4.0.3/node_modules/is-glob/index.js
var require_is_glob = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/*!
	* is-glob <https://github.com/jonschlinkert/is-glob>
	*
	* Copyright (c) 2014-2017, Jon Schlinkert.
	* Released under the MIT License.
	*/
	var isExtglob = require_is_extglob();
	var chars = {
		"{": "}",
		"(": ")",
		"[": "]"
	};
	var strictCheck = function(str) {
		if (str[0] === "!") return true;
		var index = 0;
		var pipeIndex = -2;
		var closeSquareIndex = -2;
		var closeCurlyIndex = -2;
		var closeParenIndex = -2;
		var backSlashIndex = -2;
		while (index < str.length) {
			if (str[index] === "*") return true;
			if (str[index + 1] === "?" && /[\].+)]/.test(str[index])) return true;
			if (closeSquareIndex !== -1 && str[index] === "[" && str[index + 1] !== "]") {
				if (closeSquareIndex < index) closeSquareIndex = str.indexOf("]", index);
				if (closeSquareIndex > index) {
					if (backSlashIndex === -1 || backSlashIndex > closeSquareIndex) return true;
					backSlashIndex = str.indexOf("\\", index);
					if (backSlashIndex === -1 || backSlashIndex > closeSquareIndex) return true;
				}
			}
			if (closeCurlyIndex !== -1 && str[index] === "{" && str[index + 1] !== "}") {
				closeCurlyIndex = str.indexOf("}", index);
				if (closeCurlyIndex > index) {
					backSlashIndex = str.indexOf("\\", index);
					if (backSlashIndex === -1 || backSlashIndex > closeCurlyIndex) return true;
				}
			}
			if (closeParenIndex !== -1 && str[index] === "(" && str[index + 1] === "?" && /[:!=]/.test(str[index + 2]) && str[index + 3] !== ")") {
				closeParenIndex = str.indexOf(")", index);
				if (closeParenIndex > index) {
					backSlashIndex = str.indexOf("\\", index);
					if (backSlashIndex === -1 || backSlashIndex > closeParenIndex) return true;
				}
			}
			if (pipeIndex !== -1 && str[index] === "(" && str[index + 1] !== "|") {
				if (pipeIndex < index) pipeIndex = str.indexOf("|", index);
				if (pipeIndex !== -1 && str[pipeIndex + 1] !== ")") {
					closeParenIndex = str.indexOf(")", pipeIndex);
					if (closeParenIndex > pipeIndex) {
						backSlashIndex = str.indexOf("\\", pipeIndex);
						if (backSlashIndex === -1 || backSlashIndex > closeParenIndex) return true;
					}
				}
			}
			if (str[index] === "\\") {
				var open = str[index + 1];
				index += 2;
				var close = chars[open];
				if (close) {
					var n = str.indexOf(close, index);
					if (n !== -1) index = n + 1;
				}
				if (str[index] === "!") return true;
			} else index++;
		}
		return false;
	};
	var relaxedCheck = function(str) {
		if (str[0] === "!") return true;
		var index = 0;
		while (index < str.length) {
			if (/[*?{}()[\]]/.test(str[index])) return true;
			if (str[index] === "\\") {
				var open = str[index + 1];
				index += 2;
				var close = chars[open];
				if (close) {
					var n = str.indexOf(close, index);
					if (n !== -1) index = n + 1;
				}
				if (str[index] === "!") return true;
			} else index++;
		}
		return false;
	};
	module.exports = function isGlob(str, options) {
		if (typeof str !== "string" || str === "") return false;
		if (isExtglob(str)) return true;
		var check = strictCheck;
		if (options && options.strict === false) check = relaxedCheck;
		return check(str);
	};
}));
// node_modules/.pnpm/glob-parent@5.1.2/node_modules/glob-parent/index.js
var require_glob_parent = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var isGlob = require_is_glob();
	var pathPosixDirname = __require("path").posix.dirname;
	var isWin32 = __require("os").platform() === "win32";
	var slash = "/";
	var backslash = /\\/g;
	var enclosure = /[\{\[].*[\}\]]$/;
	var globby = /(^|[^\\])([\{\[]|\([^\)]+$)/;
	var escaped = /\\([\!\*\?\|\[\]\(\)\{\}])/g;
	/**
	* @param {string} str
	* @param {Object} opts
	* @param {boolean} [opts.flipBackslashes=true]
	* @returns {string}
	*/
	module.exports = function globParent(str, opts) {
		if (Object.assign({ flipBackslashes: true }, opts).flipBackslashes && isWin32 && str.indexOf(slash) < 0) str = str.replace(backslash, slash);
		if (enclosure.test(str)) str += slash;
		str += "a";
		do
			str = pathPosixDirname(str);
		while (isGlob(str) || globby.test(str));
		return str.replace(escaped, "$1");
	};
}));
// node_modules/.pnpm/braces@3.0.3/node_modules/braces/lib/utils.js
var require_utils$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	exports.isInteger = (num) => {
		if (typeof num === "number") return Number.isInteger(num);
		if (typeof num === "string" && num.trim() !== "") return Number.isInteger(Number(num));
		return false;
	};
	/**
	* Find a node of the given type
	*/
	exports.find = (node, type) => node.nodes.find((node) => node.type === type);
	/**
	* Find a node of the given type
	*/
	exports.exceedsLimit = (min, max, step = 1, limit) => {
		if (limit === false) return false;
		if (!exports.isInteger(min) || !exports.isInteger(max)) return false;
		return (Number(max) - Number(min)) / Number(step) >= limit;
	};
	/**
	* Escape the given node with '\\' before node.value
	*/
	exports.escapeNode = (block, n = 0, type) => {
		const node = block.nodes[n];
		if (!node) return;
		if (type && node.type === type || node.type === "open" || node.type === "close") {
			if (node.escaped !== true) {
				node.value = "\\" + node.value;
				node.escaped = true;
			}
		}
	};
	/**
	* Returns true if the given brace node should be enclosed in literal braces
	*/
	exports.encloseBrace = (node) => {
		if (node.type !== "brace") return false;
		if (node.commas >> 0 + node.ranges >> 0 === 0) {
			node.invalid = true;
			return true;
		}
		return false;
	};
	/**
	* Returns true if a brace node is invalid.
	*/
	exports.isInvalidBrace = (block) => {
		if (block.type !== "brace") return false;
		if (block.invalid === true || block.dollar) return true;
		if (block.commas >> 0 + block.ranges >> 0 === 0) {
			block.invalid = true;
			return true;
		}
		if (block.open !== true || block.close !== true) {
			block.invalid = true;
			return true;
		}
		return false;
	};
	/**
	* Returns true if a node is an open or close node
	*/
	exports.isOpenOrClose = (node) => {
		if (node.type === "open" || node.type === "close") return true;
		return node.open === true || node.close === true;
	};
	/**
	* Reduce an array of text nodes.
	*/
	exports.reduce = (nodes) => nodes.reduce((acc, node) => {
		if (node.type === "text") acc.push(node.value);
		if (node.type === "range") node.type = "text";
		return acc;
	}, []);
	/**
	* Flatten an array
	*/
	exports.flatten = (...args) => {
		const result = [];
		const flat = (arr) => {
			for (let i = 0; i < arr.length; i++) {
				const ele = arr[i];
				if (Array.isArray(ele)) {
					flat(ele);
					continue;
				}
				if (ele !== void 0) result.push(ele);
			}
			return result;
		};
		flat(args);
		return result;
	};
}));
// node_modules/.pnpm/braces@3.0.3/node_modules/braces/lib/stringify.js
var require_stringify = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const utils = require_utils$3();
	module.exports = (ast, options = {}) => {
		const stringify = (node, parent = {}) => {
			const invalidBlock = options.escapeInvalid && utils.isInvalidBrace(parent);
			const invalidNode = node.invalid === true && options.escapeInvalid === true;
			let output = "";
			if (node.value) {
				if ((invalidBlock || invalidNode) && utils.isOpenOrClose(node)) return "\\" + node.value;
				return node.value;
			}
			if (node.value) return node.value;
			if (node.nodes) for (const child of node.nodes) output += stringify(child);
			return output;
		};
		return stringify(ast);
	};
}));
// node_modules/.pnpm/is-number@7.0.0/node_modules/is-number/index.js
/*!
* is-number <https://github.com/jonschlinkert/is-number>
*
* Copyright (c) 2014-present, Jon Schlinkert.
* Released under the MIT License.
*/
var require_is_number = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = function(num) {
		if (typeof num === "number") return num - num === 0;
		if (typeof num === "string" && num.trim() !== "") return Number.isFinite ? Number.isFinite(+num) : isFinite(+num);
		return false;
	};
}));
// node_modules/.pnpm/to-regex-range@5.0.1/node_modules/to-regex-range/index.js
/*!
* to-regex-range <https://github.com/micromatch/to-regex-range>
*
* Copyright (c) 2015-present, Jon Schlinkert.
* Released under the MIT License.
*/
var require_to_regex_range = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const isNumber = require_is_number();
	const toRegexRange = (min, max, options) => {
		if (isNumber(min) === false) throw new TypeError("toRegexRange: expected the first argument to be a number");
		if (max === void 0 || min === max) return String(min);
		if (isNumber(max) === false) throw new TypeError("toRegexRange: expected the second argument to be a number.");
		let opts = {
			relaxZeros: true,
			...options
		};
		if (typeof opts.strictZeros === "boolean") opts.relaxZeros = opts.strictZeros === false;
		let relax = String(opts.relaxZeros);
		let shorthand = String(opts.shorthand);
		let capture = String(opts.capture);
		let wrap = String(opts.wrap);
		let cacheKey = min + ":" + max + "=" + relax + shorthand + capture + wrap;
		if (toRegexRange.cache.hasOwnProperty(cacheKey)) return toRegexRange.cache[cacheKey].result;
		let a = Math.min(min, max);
		let b = Math.max(min, max);
		if (Math.abs(a - b) === 1) {
			let result = min + "|" + max;
			if (opts.capture) return `(${result})`;
			if (opts.wrap === false) return result;
			return `(?:${result})`;
		}
		let isPadded = hasPadding(min) || hasPadding(max);
		let state = {
			min,
			max,
			a,
			b
		};
		let positives = [];
		let negatives = [];
		if (isPadded) {
			state.isPadded = isPadded;
			state.maxLen = String(state.max).length;
		}
		if (a < 0) {
			negatives = splitToPatterns(b < 0 ? Math.abs(b) : 1, Math.abs(a), state, opts);
			a = state.a = 0;
		}
		if (b >= 0) positives = splitToPatterns(a, b, state, opts);
		state.negatives = negatives;
		state.positives = positives;
		state.result = collatePatterns(negatives, positives, opts);
		if (opts.capture === true) state.result = `(${state.result})`;
		else if (opts.wrap !== false && positives.length + negatives.length > 1) state.result = `(?:${state.result})`;
		toRegexRange.cache[cacheKey] = state;
		return state.result;
	};
	function collatePatterns(neg, pos, options) {
		let onlyNegative = filterPatterns(neg, pos, "-", false, options) || [];
		let onlyPositive = filterPatterns(pos, neg, "", false, options) || [];
		let intersected = filterPatterns(neg, pos, "-?", true, options) || [];
		return onlyNegative.concat(intersected).concat(onlyPositive).join("|");
	}
	function splitToRanges(min, max) {
		let nines = 1;
		let zeros = 1;
		let stop = countNines(min, nines);
		let stops = /* @__PURE__ */ new Set([max]);
		while (min <= stop && stop <= max) {
			stops.add(stop);
			nines += 1;
			stop = countNines(min, nines);
		}
		stop = countZeros(max + 1, zeros) - 1;
		while (min < stop && stop <= max) {
			stops.add(stop);
			zeros += 1;
			stop = countZeros(max + 1, zeros) - 1;
		}
		stops = [...stops];
		stops.sort(compare);
		return stops;
	}
	/**
	* Convert a range to a regex pattern
	* @param {Number} `start`
	* @param {Number} `stop`
	* @return {String}
	*/
	function rangeToPattern(start, stop, options) {
		if (start === stop) return {
			pattern: start,
			count: [],
			digits: 0
		};
		let zipped = zip(start, stop);
		let digits = zipped.length;
		let pattern = "";
		let count = 0;
		for (let i = 0; i < digits; i++) {
			let [startDigit, stopDigit] = zipped[i];
			if (startDigit === stopDigit) pattern += startDigit;
			else if (startDigit !== "0" || stopDigit !== "9") pattern += toCharacterClass(startDigit, stopDigit, options);
			else count++;
		}
		if (count) pattern += options.shorthand === true ? "\\d" : "[0-9]";
		return {
			pattern,
			count: [count],
			digits
		};
	}
	function splitToPatterns(min, max, tok, options) {
		let ranges = splitToRanges(min, max);
		let tokens = [];
		let start = min;
		let prev;
		for (let i = 0; i < ranges.length; i++) {
			let max = ranges[i];
			let obj = rangeToPattern(String(start), String(max), options);
			let zeros = "";
			if (!tok.isPadded && prev && prev.pattern === obj.pattern) {
				if (prev.count.length > 1) prev.count.pop();
				prev.count.push(obj.count[0]);
				prev.string = prev.pattern + toQuantifier(prev.count);
				start = max + 1;
				continue;
			}
			if (tok.isPadded) zeros = padZeros(max, tok, options);
			obj.string = zeros + obj.pattern + toQuantifier(obj.count);
			tokens.push(obj);
			start = max + 1;
			prev = obj;
		}
		return tokens;
	}
	function filterPatterns(arr, comparison, prefix, intersection, options) {
		let result = [];
		for (let ele of arr) {
			let { string } = ele;
			if (!intersection && !contains(comparison, "string", string)) result.push(prefix + string);
			if (intersection && contains(comparison, "string", string)) result.push(prefix + string);
		}
		return result;
	}
	/**
	* Zip strings
	*/
	function zip(a, b) {
		let arr = [];
		for (let i = 0; i < a.length; i++) arr.push([a[i], b[i]]);
		return arr;
	}
	function compare(a, b) {
		return a > b ? 1 : b > a ? -1 : 0;
	}
	function contains(arr, key, val) {
		return arr.some((ele) => ele[key] === val);
	}
	function countNines(min, len) {
		return Number(String(min).slice(0, -len) + "9".repeat(len));
	}
	function countZeros(integer, zeros) {
		return integer - integer % Math.pow(10, zeros);
	}
	function toQuantifier(digits) {
		let [start = 0, stop = ""] = digits;
		if (stop || start > 1) return `{${start + (stop ? "," + stop : "")}}`;
		return "";
	}
	function toCharacterClass(a, b, options) {
		return `[${a}${b - a === 1 ? "" : "-"}${b}]`;
	}
	function hasPadding(str) {
		return /^-?(0+)\d/.test(str);
	}
	function padZeros(value, tok, options) {
		if (!tok.isPadded) return value;
		let diff = Math.abs(tok.maxLen - String(value).length);
		let relax = options.relaxZeros !== false;
		switch (diff) {
			case 0: return "";
			case 1: return relax ? "0?" : "0";
			case 2: return relax ? "0{0,2}" : "00";
			default: return relax ? `0{0,${diff}}` : `0{${diff}}`;
		}
	}
	/**
	* Cache
	*/
	toRegexRange.cache = {};
	toRegexRange.clearCache = () => toRegexRange.cache = {};
	/**
	* Expose `toRegexRange`
	*/
	module.exports = toRegexRange;
}));
// node_modules/.pnpm/fill-range@7.1.1/node_modules/fill-range/index.js
/*!
* fill-range <https://github.com/jonschlinkert/fill-range>
*
* Copyright (c) 2014-present, Jon Schlinkert.
* Licensed under the MIT License.
*/
var require_fill_range = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const util = __require("util");
	const toRegexRange = require_to_regex_range();
	const isObject = (val) => val !== null && typeof val === "object" && !Array.isArray(val);
	const transform = (toNumber) => {
		return (value) => toNumber === true ? Number(value) : String(value);
	};
	const isValidValue = (value) => {
		return typeof value === "number" || typeof value === "string" && value !== "";
	};
	const isNumber = (num) => Number.isInteger(+num);
	const zeros = (input) => {
		let value = `${input}`;
		let index = -1;
		if (value[0] === "-") value = value.slice(1);
		if (value === "0") return false;
		while (value[++index] === "0");
		return index > 0;
	};
	const stringify = (start, end, options) => {
		if (typeof start === "string" || typeof end === "string") return true;
		return options.stringify === true;
	};
	const pad = (input, maxLength, toNumber) => {
		if (maxLength > 0) {
			let dash = input[0] === "-" ? "-" : "";
			if (dash) input = input.slice(1);
			input = dash + input.padStart(dash ? maxLength - 1 : maxLength, "0");
		}
		if (toNumber === false) return String(input);
		return input;
	};
	const toMaxLen = (input, maxLength) => {
		let negative = input[0] === "-" ? "-" : "";
		if (negative) {
			input = input.slice(1);
			maxLength--;
		}
		while (input.length < maxLength) input = "0" + input;
		return negative ? "-" + input : input;
	};
	const toSequence = (parts, options, maxLen) => {
		parts.negatives.sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
		parts.positives.sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
		let prefix = options.capture ? "" : "?:";
		let positives = "";
		let negatives = "";
		let result;
		if (parts.positives.length) positives = parts.positives.map((v) => toMaxLen(String(v), maxLen)).join("|");
		if (parts.negatives.length) negatives = `-(${prefix}${parts.negatives.map((v) => toMaxLen(String(v), maxLen)).join("|")})`;
		if (positives && negatives) result = `${positives}|${negatives}`;
		else result = positives || negatives;
		if (options.wrap) return `(${prefix}${result})`;
		return result;
	};
	const toRange = (a, b, isNumbers, options) => {
		if (isNumbers) return toRegexRange(a, b, {
			wrap: false,
			...options
		});
		let start = String.fromCharCode(a);
		if (a === b) return start;
		return `[${start}-${String.fromCharCode(b)}]`;
	};
	const toRegex = (start, end, options) => {
		if (Array.isArray(start)) {
			let wrap = options.wrap === true;
			let prefix = options.capture ? "" : "?:";
			return wrap ? `(${prefix}${start.join("|")})` : start.join("|");
		}
		return toRegexRange(start, end, options);
	};
	const rangeError = (...args) => {
		return /* @__PURE__ */ new RangeError("Invalid range arguments: " + util.inspect(...args));
	};
	const invalidRange = (start, end, options) => {
		if (options.strictRanges === true) throw rangeError([start, end]);
		return [];
	};
	const invalidStep = (step, options) => {
		if (options.strictRanges === true) throw new TypeError(`Expected step "${step}" to be a number`);
		return [];
	};
	const fillNumbers = (start, end, step = 1, options = {}) => {
		let a = Number(start);
		let b = Number(end);
		if (!Number.isInteger(a) || !Number.isInteger(b)) {
			if (options.strictRanges === true) throw rangeError([start, end]);
			return [];
		}
		if (a === 0) a = 0;
		if (b === 0) b = 0;
		let descending = a > b;
		let startString = String(start);
		let endString = String(end);
		let stepString = String(step);
		step = Math.max(Math.abs(step), 1);
		let padded = zeros(startString) || zeros(endString) || zeros(stepString);
		let maxLen = padded ? Math.max(startString.length, endString.length, stepString.length) : 0;
		let toNumber = padded === false && stringify(start, end, options) === false;
		let format = options.transform || transform(toNumber);
		if (options.toRegex && step === 1) return toRange(toMaxLen(start, maxLen), toMaxLen(end, maxLen), true, options);
		let parts = {
			negatives: [],
			positives: []
		};
		let push = (num) => parts[num < 0 ? "negatives" : "positives"].push(Math.abs(num));
		let range = [];
		let index = 0;
		while (descending ? a >= b : a <= b) {
			if (options.toRegex === true && step > 1) push(a);
			else range.push(pad(format(a, index), maxLen, toNumber));
			a = descending ? a - step : a + step;
			index++;
		}
		if (options.toRegex === true) return step > 1 ? toSequence(parts, options, maxLen) : toRegex(range, null, {
			wrap: false,
			...options
		});
		return range;
	};
	const fillLetters = (start, end, step = 1, options = {}) => {
		if (!isNumber(start) && start.length > 1 || !isNumber(end) && end.length > 1) return invalidRange(start, end, options);
		let format = options.transform || ((val) => String.fromCharCode(val));
		let a = `${start}`.charCodeAt(0);
		let b = `${end}`.charCodeAt(0);
		let descending = a > b;
		let min = Math.min(a, b);
		let max = Math.max(a, b);
		if (options.toRegex && step === 1) return toRange(min, max, false, options);
		let range = [];
		let index = 0;
		while (descending ? a >= b : a <= b) {
			range.push(format(a, index));
			a = descending ? a - step : a + step;
			index++;
		}
		if (options.toRegex === true) return toRegex(range, null, {
			wrap: false,
			options
		});
		return range;
	};
	const fill = (start, end, step, options = {}) => {
		if (end == null && isValidValue(start)) return [start];
		if (!isValidValue(start) || !isValidValue(end)) return invalidRange(start, end, options);
		if (typeof step === "function") return fill(start, end, 1, { transform: step });
		if (isObject(step)) return fill(start, end, 0, step);
		let opts = { ...options };
		if (opts.capture === true) opts.wrap = true;
		step = step || opts.step || 1;
		if (!isNumber(step)) {
			if (step != null && !isObject(step)) return invalidStep(step, opts);
			return fill(start, end, 1, step);
		}
		if (isNumber(start) && isNumber(end)) return fillNumbers(start, end, step, opts);
		return fillLetters(start, end, Math.max(Math.abs(step), 1), opts);
	};
	module.exports = fill;
}));
// node_modules/.pnpm/braces@3.0.3/node_modules/braces/lib/compile.js
var require_compile = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const fill = require_fill_range();
	const utils = require_utils$3();
	const compile = (ast, options = {}) => {
		const walk = (node, parent = {}) => {
			const invalidBlock = utils.isInvalidBrace(parent);
			const invalidNode = node.invalid === true && options.escapeInvalid === true;
			const invalid = invalidBlock === true || invalidNode === true;
			const prefix = options.escapeInvalid === true ? "\\" : "";
			let output = "";
			if (node.isOpen === true) return prefix + node.value;
			if (node.isClose === true) {
				console.log("node.isClose", prefix, node.value);
				return prefix + node.value;
			}
			if (node.type === "open") return invalid ? prefix + node.value : "(";
			if (node.type === "close") return invalid ? prefix + node.value : ")";
			if (node.type === "comma") return node.prev.type === "comma" ? "" : invalid ? node.value : "|";
			if (node.value) return node.value;
			if (node.nodes && node.ranges > 0) {
				const args = utils.reduce(node.nodes);
				const range = fill(...args, {
					...options,
					wrap: false,
					toRegex: true,
					strictZeros: true
				});
				if (range.length !== 0) return args.length > 1 && range.length > 1 ? `(${range})` : range;
			}
			if (node.nodes) for (const child of node.nodes) output += walk(child, node);
			return output;
		};
		return walk(ast);
	};
	module.exports = compile;
}));
// node_modules/.pnpm/braces@3.0.3/node_modules/braces/lib/expand.js
var require_expand = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const fill = require_fill_range();
	const stringify = require_stringify();
	const utils = require_utils$3();
	const append = (queue = "", stash = "", enclose = false) => {
		const result = [];
		queue = [].concat(queue);
		stash = [].concat(stash);
		if (!stash.length) return queue;
		if (!queue.length) return enclose ? utils.flatten(stash).map((ele) => `{${ele}}`) : stash;
		for (const item of queue) if (Array.isArray(item)) for (const value of item) result.push(append(value, stash, enclose));
		else for (let ele of stash) {
			if (enclose === true && typeof ele === "string") ele = `{${ele}}`;
			result.push(Array.isArray(ele) ? append(item, ele, enclose) : item + ele);
		}
		return utils.flatten(result);
	};
	const expand = (ast, options = {}) => {
		const rangeLimit = options.rangeLimit === void 0 ? 1e3 : options.rangeLimit;
		const walk = (node, parent = {}) => {
			node.queue = [];
			let p = parent;
			let q = parent.queue;
			while (p.type !== "brace" && p.type !== "root" && p.parent) {
				p = p.parent;
				q = p.queue;
			}
			if (node.invalid || node.dollar) {
				q.push(append(q.pop(), stringify(node, options)));
				return;
			}
			if (node.type === "brace" && node.invalid !== true && node.nodes.length === 2) {
				q.push(append(q.pop(), ["{}"]));
				return;
			}
			if (node.nodes && node.ranges > 0) {
				const args = utils.reduce(node.nodes);
				if (utils.exceedsLimit(...args, options.step, rangeLimit)) throw new RangeError("expanded array length exceeds range limit. Use options.rangeLimit to increase or disable the limit.");
				let range = fill(...args, options);
				if (range.length === 0) range = stringify(node, options);
				q.push(append(q.pop(), range));
				node.nodes = [];
				return;
			}
			const enclose = utils.encloseBrace(node);
			let queue = node.queue;
			let block = node;
			while (block.type !== "brace" && block.type !== "root" && block.parent) {
				block = block.parent;
				queue = block.queue;
			}
			for (let i = 0; i < node.nodes.length; i++) {
				const child = node.nodes[i];
				if (child.type === "comma" && node.type === "brace") {
					if (i === 1) queue.push("");
					queue.push("");
					continue;
				}
				if (child.type === "close") {
					q.push(append(q.pop(), queue, enclose));
					continue;
				}
				if (child.value && child.type !== "open") {
					queue.push(append(queue.pop(), child.value));
					continue;
				}
				if (child.nodes) walk(child, node);
			}
			return queue;
		};
		return utils.flatten(walk(ast));
	};
	module.exports = expand;
}));
// node_modules/.pnpm/braces@3.0.3/node_modules/braces/lib/constants.js
var require_constants$2 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = {
		MAX_LENGTH: 1e4,
		CHAR_0: "0",
		CHAR_9: "9",
		CHAR_UPPERCASE_A: "A",
		CHAR_LOWERCASE_A: "a",
		CHAR_UPPERCASE_Z: "Z",
		CHAR_LOWERCASE_Z: "z",
		CHAR_LEFT_PARENTHESES: "(",
		CHAR_RIGHT_PARENTHESES: ")",
		CHAR_ASTERISK: "*",
		CHAR_AMPERSAND: "&",
		CHAR_AT: "@",
		CHAR_BACKSLASH: "\\",
		CHAR_BACKTICK: "`",
		CHAR_CARRIAGE_RETURN: "\r",
		CHAR_CIRCUMFLEX_ACCENT: "^",
		CHAR_COLON: ":",
		CHAR_COMMA: ",",
		CHAR_DOLLAR: "$",
		CHAR_DOT: ".",
		CHAR_DOUBLE_QUOTE: "\"",
		CHAR_EQUAL: "=",
		CHAR_EXCLAMATION_MARK: "!",
		CHAR_FORM_FEED: "\f",
		CHAR_FORWARD_SLASH: "/",
		CHAR_HASH: "#",
		CHAR_HYPHEN_MINUS: "-",
		CHAR_LEFT_ANGLE_BRACKET: "<",
		CHAR_LEFT_CURLY_BRACE: "{",
		CHAR_LEFT_SQUARE_BRACKET: "[",
		CHAR_LINE_FEED: "\n",
		CHAR_NO_BREAK_SPACE: "\xA0",
		CHAR_PERCENT: "%",
		CHAR_PLUS: "+",
		CHAR_QUESTION_MARK: "?",
		CHAR_RIGHT_ANGLE_BRACKET: ">",
		CHAR_RIGHT_CURLY_BRACE: "}",
		CHAR_RIGHT_SQUARE_BRACKET: "]",
		CHAR_SEMICOLON: ";",
		CHAR_SINGLE_QUOTE: "'",
		CHAR_SPACE: " ",
		CHAR_TAB: "	",
		CHAR_UNDERSCORE: "_",
		CHAR_VERTICAL_LINE: "|",
		CHAR_ZERO_WIDTH_NOBREAK_SPACE: "﻿"
	};
}));
// node_modules/.pnpm/braces@3.0.3/node_modules/braces/lib/parse.js
var require_parse$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const stringify = require_stringify();
	/**
	* Constants
	*/
	const { MAX_LENGTH, CHAR_BACKSLASH, CHAR_BACKTICK, CHAR_COMMA, CHAR_DOT, CHAR_LEFT_PARENTHESES, CHAR_RIGHT_PARENTHESES, CHAR_LEFT_CURLY_BRACE, CHAR_RIGHT_CURLY_BRACE, CHAR_LEFT_SQUARE_BRACKET, CHAR_RIGHT_SQUARE_BRACKET, CHAR_DOUBLE_QUOTE, CHAR_SINGLE_QUOTE, CHAR_NO_BREAK_SPACE, CHAR_ZERO_WIDTH_NOBREAK_SPACE } = require_constants$2();
	/**
	* parse
	*/
	const parse = (input, options = {}) => {
		if (typeof input !== "string") throw new TypeError("Expected a string");
		const opts = options || {};
		const max = typeof opts.maxLength === "number" ? Math.min(MAX_LENGTH, opts.maxLength) : MAX_LENGTH;
		if (input.length > max) throw new SyntaxError(`Input length (${input.length}), exceeds max characters (${max})`);
		const ast = {
			type: "root",
			input,
			nodes: []
		};
		const stack = [ast];
		let block = ast;
		let prev = ast;
		let brackets = 0;
		const length = input.length;
		let index = 0;
		let depth = 0;
		let value;
		/**
		* Helpers
		*/
		const advance = () => input[index++];
		const push = (node) => {
			if (node.type === "text" && prev.type === "dot") prev.type = "text";
			if (prev && prev.type === "text" && node.type === "text") {
				prev.value += node.value;
				return;
			}
			block.nodes.push(node);
			node.parent = block;
			node.prev = prev;
			prev = node;
			return node;
		};
		push({ type: "bos" });
		while (index < length) {
			block = stack[stack.length - 1];
			value = advance();
			/**
			* Invalid chars
			*/
			if (value === CHAR_ZERO_WIDTH_NOBREAK_SPACE || value === CHAR_NO_BREAK_SPACE) continue;
			/**
			* Escaped chars
			*/
			if (value === CHAR_BACKSLASH) {
				push({
					type: "text",
					value: (options.keepEscaping ? value : "") + advance()
				});
				continue;
			}
			/**
			* Right square bracket (literal): ']'
			*/
			if (value === CHAR_RIGHT_SQUARE_BRACKET) {
				push({
					type: "text",
					value: "\\" + value
				});
				continue;
			}
			/**
			* Left square bracket: '['
			*/
			if (value === CHAR_LEFT_SQUARE_BRACKET) {
				brackets++;
				let next;
				while (index < length && (next = advance())) {
					value += next;
					if (next === CHAR_LEFT_SQUARE_BRACKET) {
						brackets++;
						continue;
					}
					if (next === CHAR_BACKSLASH) {
						value += advance();
						continue;
					}
					if (next === CHAR_RIGHT_SQUARE_BRACKET) {
						brackets--;
						if (brackets === 0) break;
					}
				}
				push({
					type: "text",
					value
				});
				continue;
			}
			/**
			* Parentheses
			*/
			if (value === CHAR_LEFT_PARENTHESES) {
				block = push({
					type: "paren",
					nodes: []
				});
				stack.push(block);
				push({
					type: "text",
					value
				});
				continue;
			}
			if (value === CHAR_RIGHT_PARENTHESES) {
				if (block.type !== "paren") {
					push({
						type: "text",
						value
					});
					continue;
				}
				block = stack.pop();
				push({
					type: "text",
					value
				});
				block = stack[stack.length - 1];
				continue;
			}
			/**
			* Quotes: '|"|`
			*/
			if (value === CHAR_DOUBLE_QUOTE || value === CHAR_SINGLE_QUOTE || value === CHAR_BACKTICK) {
				const open = value;
				let next;
				if (options.keepQuotes !== true) value = "";
				while (index < length && (next = advance())) {
					if (next === CHAR_BACKSLASH) {
						value += next + advance();
						continue;
					}
					if (next === open) {
						if (options.keepQuotes === true) value += next;
						break;
					}
					value += next;
				}
				push({
					type: "text",
					value
				});
				continue;
			}
			/**
			* Left curly brace: '{'
			*/
			if (value === CHAR_LEFT_CURLY_BRACE) {
				depth++;
				block = push({
					type: "brace",
					open: true,
					close: false,
					dollar: prev.value && prev.value.slice(-1) === "$" || block.dollar === true,
					depth,
					commas: 0,
					ranges: 0,
					nodes: []
				});
				stack.push(block);
				push({
					type: "open",
					value
				});
				continue;
			}
			/**
			* Right curly brace: '}'
			*/
			if (value === CHAR_RIGHT_CURLY_BRACE) {
				if (block.type !== "brace") {
					push({
						type: "text",
						value
					});
					continue;
				}
				const type = "close";
				block = stack.pop();
				block.close = true;
				push({
					type,
					value
				});
				depth--;
				block = stack[stack.length - 1];
				continue;
			}
			/**
			* Comma: ','
			*/
			if (value === CHAR_COMMA && depth > 0) {
				if (block.ranges > 0) {
					block.ranges = 0;
					const open = block.nodes.shift();
					block.nodes = [open, {
						type: "text",
						value: stringify(block)
					}];
				}
				push({
					type: "comma",
					value
				});
				block.commas++;
				continue;
			}
			/**
			* Dot: '.'
			*/
			if (value === CHAR_DOT && depth > 0 && block.commas === 0) {
				const siblings = block.nodes;
				if (depth === 0 || siblings.length === 0) {
					push({
						type: "text",
						value
					});
					continue;
				}
				if (prev.type === "dot") {
					block.range = [];
					prev.value += value;
					prev.type = "range";
					if (block.nodes.length !== 3 && block.nodes.length !== 5) {
						block.invalid = true;
						block.ranges = 0;
						prev.type = "text";
						continue;
					}
					block.ranges++;
					block.args = [];
					continue;
				}
				if (prev.type === "range") {
					siblings.pop();
					const before = siblings[siblings.length - 1];
					before.value += prev.value + value;
					prev = before;
					block.ranges--;
					continue;
				}
				push({
					type: "dot",
					value
				});
				continue;
			}
			/**
			* Text
			*/
			push({
				type: "text",
				value
			});
		}
		do {
			block = stack.pop();
			if (block.type !== "root") {
				block.nodes.forEach((node) => {
					if (!node.nodes) {
						if (node.type === "open") node.isOpen = true;
						if (node.type === "close") node.isClose = true;
						if (!node.nodes) node.type = "text";
						node.invalid = true;
					}
				});
				const parent = stack[stack.length - 1];
				const index = parent.nodes.indexOf(block);
				parent.nodes.splice(index, 1, ...block.nodes);
			}
		} while (stack.length > 0);
		push({ type: "eos" });
		return ast;
	};
	module.exports = parse;
}));
// node_modules/.pnpm/braces@3.0.3/node_modules/braces/index.js
var require_braces = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const stringify = require_stringify();
	const compile = require_compile();
	const expand = require_expand();
	const parse = require_parse$1();
	/**
	* Expand the given pattern or create a regex-compatible string.
	*
	* ```js
	* const braces = require('braces');
	* console.log(braces('{a,b,c}', { compile: true })); //=> ['(a|b|c)']
	* console.log(braces('{a,b,c}')); //=> ['a', 'b', 'c']
	* ```
	* @param {String} `str`
	* @param {Object} `options`
	* @return {String}
	* @api public
	*/
	const braces = (input, options = {}) => {
		let output = [];
		if (Array.isArray(input)) for (const pattern of input) {
			const result = braces.create(pattern, options);
			if (Array.isArray(result)) output.push(...result);
			else output.push(result);
		}
		else output = [].concat(braces.create(input, options));
		if (options && options.expand === true && options.nodupes === true) output = [...new Set(output)];
		return output;
	};
	/**
	* Parse the given `str` with the given `options`.
	*
	* ```js
	* // braces.parse(pattern, [, options]);
	* const ast = braces.parse('a/{b,c}/d');
	* console.log(ast);
	* ```
	* @param {String} pattern Brace pattern to parse
	* @param {Object} options
	* @return {Object} Returns an AST
	* @api public
	*/
	braces.parse = (input, options = {}) => parse(input, options);
	/**
	* Creates a braces string from an AST, or an AST node.
	*
	* ```js
	* const braces = require('braces');
	* let ast = braces.parse('foo/{a,b}/bar');
	* console.log(stringify(ast.nodes[2])); //=> '{a,b}'
	* ```
	* @param {String} `input` Brace pattern or AST.
	* @param {Object} `options`
	* @return {Array} Returns an array of expanded values.
	* @api public
	*/
	braces.stringify = (input, options = {}) => {
		if (typeof input === "string") return stringify(braces.parse(input, options), options);
		return stringify(input, options);
	};
	/**
	* Compiles a brace pattern into a regex-compatible, optimized string.
	* This method is called by the main [braces](#braces) function by default.
	*
	* ```js
	* const braces = require('braces');
	* console.log(braces.compile('a/{b,c}/d'));
	* //=> ['a/(b|c)/d']
	* ```
	* @param {String} `input` Brace pattern or AST.
	* @param {Object} `options`
	* @return {Array} Returns an array of expanded values.
	* @api public
	*/
	braces.compile = (input, options = {}) => {
		if (typeof input === "string") input = braces.parse(input, options);
		return compile(input, options);
	};
	/**
	* Expands a brace pattern into an array. This method is called by the
	* main [braces](#braces) function when `options.expand` is true. Before
	* using this method it's recommended that you read the [performance notes](#performance))
	* and advantages of using [.compile](#compile) instead.
	*
	* ```js
	* const braces = require('braces');
	* console.log(braces.expand('a/{b,c}/d'));
	* //=> ['a/b/d', 'a/c/d'];
	* ```
	* @param {String} `pattern` Brace pattern
	* @param {Object} `options`
	* @return {Array} Returns an array of expanded values.
	* @api public
	*/
	braces.expand = (input, options = {}) => {
		if (typeof input === "string") input = braces.parse(input, options);
		let result = expand(input, options);
		if (options.noempty === true) result = result.filter(Boolean);
		if (options.nodupes === true) result = [...new Set(result)];
		return result;
	};
	/**
	* Processes a brace pattern and returns either an expanded array
	* (if `options.expand` is true), a highly optimized regex-compatible string.
	* This method is called by the main [braces](#braces) function.
	*
	* ```js
	* const braces = require('braces');
	* console.log(braces.create('user-{200..300}/project-{a,b,c}-{1..10}'))
	* //=> 'user-(20[0-9]|2[1-9][0-9]|300)/project-(a|b|c)-([1-9]|10)'
	* ```
	* @param {String} `pattern` Brace pattern
	* @param {Object} `options`
	* @return {Array} Returns an array of expanded values.
	* @api public
	*/
	braces.create = (input, options = {}) => {
		if (input === "" || input.length < 3) return [input];
		return options.expand !== true ? braces.compile(input, options) : braces.expand(input, options);
	};
	/**
	* Expose "braces"
	*/
	module.exports = braces;
}));
// node_modules/.pnpm/picomatch@2.3.2/node_modules/picomatch/lib/constants.js
var require_constants$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const path = __require("path");
	const WIN_SLASH = "\\\\/";
	const WIN_NO_SLASH = `[^${WIN_SLASH}]`;
	const DEFAULT_MAX_EXTGLOB_RECURSION = 0;
	/**
	* Posix glob regex
	*/
	const DOT_LITERAL = "\\.";
	const PLUS_LITERAL = "\\+";
	const QMARK_LITERAL = "\\?";
	const SLASH_LITERAL = "\\/";
	const ONE_CHAR = "(?=.)";
	const QMARK = "[^/]";
	const END_ANCHOR = `(?:${SLASH_LITERAL}|$)`;
	const START_ANCHOR = `(?:^|${SLASH_LITERAL})`;
	const DOTS_SLASH = `${DOT_LITERAL}{1,2}${END_ANCHOR}`;
	const POSIX_CHARS = {
		DOT_LITERAL,
		PLUS_LITERAL,
		QMARK_LITERAL,
		SLASH_LITERAL,
		ONE_CHAR,
		QMARK,
		END_ANCHOR,
		DOTS_SLASH,
		NO_DOT: `(?!${DOT_LITERAL})`,
		NO_DOTS: `(?!${START_ANCHOR}${DOTS_SLASH})`,
		NO_DOT_SLASH: `(?!${DOT_LITERAL}{0,1}${END_ANCHOR})`,
		NO_DOTS_SLASH: `(?!${DOTS_SLASH})`,
		QMARK_NO_DOT: `[^.${SLASH_LITERAL}]`,
		STAR: `${QMARK}*?`,
		START_ANCHOR
	};
	/**
	* Windows glob regex
	*/
	const WINDOWS_CHARS = {
		...POSIX_CHARS,
		SLASH_LITERAL: `[${WIN_SLASH}]`,
		QMARK: WIN_NO_SLASH,
		STAR: `${WIN_NO_SLASH}*?`,
		DOTS_SLASH: `${DOT_LITERAL}{1,2}(?:[${WIN_SLASH}]|$)`,
		NO_DOT: `(?!${DOT_LITERAL})`,
		NO_DOTS: `(?!(?:^|[${WIN_SLASH}])${DOT_LITERAL}{1,2}(?:[${WIN_SLASH}]|$))`,
		NO_DOT_SLASH: `(?!${DOT_LITERAL}{0,1}(?:[${WIN_SLASH}]|$))`,
		NO_DOTS_SLASH: `(?!${DOT_LITERAL}{1,2}(?:[${WIN_SLASH}]|$))`,
		QMARK_NO_DOT: `[^.${WIN_SLASH}]`,
		START_ANCHOR: `(?:^|[${WIN_SLASH}])`,
		END_ANCHOR: `(?:[${WIN_SLASH}]|$)`
	};
	module.exports = {
		DEFAULT_MAX_EXTGLOB_RECURSION,
		MAX_LENGTH: 65536,
		POSIX_REGEX_SOURCE: {
			__proto__: null,
			alnum: "a-zA-Z0-9",
			alpha: "a-zA-Z",
			ascii: "\\x00-\\x7F",
			blank: " \\t",
			cntrl: "\\x00-\\x1F\\x7F",
			digit: "0-9",
			graph: "\\x21-\\x7E",
			lower: "a-z",
			print: "\\x20-\\x7E ",
			punct: "\\-!\"#$%&'()\\*+,./:;<=>?@[\\]^_`{|}~",
			space: " \\t\\r\\n\\v\\f",
			upper: "A-Z",
			word: "A-Za-z0-9_",
			xdigit: "A-Fa-f0-9"
		},
		REGEX_BACKSLASH: /\\(?![*+?^${}(|)[\]])/g,
		REGEX_NON_SPECIAL_CHARS: /^[^@![\].,$*+?^{}()|\\/]+/,
		REGEX_SPECIAL_CHARS: /[-*+?.^${}(|)[\]]/,
		REGEX_SPECIAL_CHARS_BACKREF: /(\\?)((\W)(\3*))/g,
		REGEX_SPECIAL_CHARS_GLOBAL: /([-*+?.^${}(|)[\]])/g,
		REGEX_REMOVE_BACKSLASH: /(?:\[.*?[^\\]\]|\\(?=.))/g,
		REPLACEMENTS: {
			__proto__: null,
			"***": "*",
			"**/**": "**",
			"**/**/**": "**"
		},
		CHAR_0: 48,
		CHAR_9: 57,
		CHAR_UPPERCASE_A: 65,
		CHAR_LOWERCASE_A: 97,
		CHAR_UPPERCASE_Z: 90,
		CHAR_LOWERCASE_Z: 122,
		CHAR_LEFT_PARENTHESES: 40,
		CHAR_RIGHT_PARENTHESES: 41,
		CHAR_ASTERISK: 42,
		CHAR_AMPERSAND: 38,
		CHAR_AT: 64,
		CHAR_BACKWARD_SLASH: 92,
		CHAR_CARRIAGE_RETURN: 13,
		CHAR_CIRCUMFLEX_ACCENT: 94,
		CHAR_COLON: 58,
		CHAR_COMMA: 44,
		CHAR_DOT: 46,
		CHAR_DOUBLE_QUOTE: 34,
		CHAR_EQUAL: 61,
		CHAR_EXCLAMATION_MARK: 33,
		CHAR_FORM_FEED: 12,
		CHAR_FORWARD_SLASH: 47,
		CHAR_GRAVE_ACCENT: 96,
		CHAR_HASH: 35,
		CHAR_HYPHEN_MINUS: 45,
		CHAR_LEFT_ANGLE_BRACKET: 60,
		CHAR_LEFT_CURLY_BRACE: 123,
		CHAR_LEFT_SQUARE_BRACKET: 91,
		CHAR_LINE_FEED: 10,
		CHAR_NO_BREAK_SPACE: 160,
		CHAR_PERCENT: 37,
		CHAR_PLUS: 43,
		CHAR_QUESTION_MARK: 63,
		CHAR_RIGHT_ANGLE_BRACKET: 62,
		CHAR_RIGHT_CURLY_BRACE: 125,
		CHAR_RIGHT_SQUARE_BRACKET: 93,
		CHAR_SEMICOLON: 59,
		CHAR_SINGLE_QUOTE: 39,
		CHAR_SPACE: 32,
		CHAR_TAB: 9,
		CHAR_UNDERSCORE: 95,
		CHAR_VERTICAL_LINE: 124,
		CHAR_ZERO_WIDTH_NOBREAK_SPACE: 65279,
		SEP: path.sep,
		/**
		* Create EXTGLOB_CHARS
		*/
		extglobChars(chars) {
			return {
				"!": {
					type: "negate",
					open: "(?:(?!(?:",
					close: `))${chars.STAR})`
				},
				"?": {
					type: "qmark",
					open: "(?:",
					close: ")?"
				},
				"+": {
					type: "plus",
					open: "(?:",
					close: ")+"
				},
				"*": {
					type: "star",
					open: "(?:",
					close: ")*"
				},
				"@": {
					type: "at",
					open: "(?:",
					close: ")"
				}
			};
		},
		/**
		* Create GLOB_CHARS
		*/
		globChars(win32) {
			return win32 === true ? WINDOWS_CHARS : POSIX_CHARS;
		}
	};
}));
// node_modules/.pnpm/picomatch@2.3.2/node_modules/picomatch/lib/utils.js
var require_utils$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	const path = __require("path");
	const win32 = process.platform === "win32";
	const { REGEX_BACKSLASH, REGEX_REMOVE_BACKSLASH, REGEX_SPECIAL_CHARS, REGEX_SPECIAL_CHARS_GLOBAL } = require_constants$1();
	exports.isObject = (val) => val !== null && typeof val === "object" && !Array.isArray(val);
	exports.hasRegexChars = (str) => REGEX_SPECIAL_CHARS.test(str);
	exports.isRegexChar = (str) => str.length === 1 && exports.hasRegexChars(str);
	exports.escapeRegex = (str) => str.replace(REGEX_SPECIAL_CHARS_GLOBAL, "\\$1");
	exports.toPosixSlashes = (str) => str.replace(REGEX_BACKSLASH, "/");
	exports.removeBackslashes = (str) => {
		return str.replace(REGEX_REMOVE_BACKSLASH, (match) => {
			return match === "\\" ? "" : match;
		});
	};
	exports.supportsLookbehinds = () => {
		const segs = process.version.slice(1).split(".").map(Number);
		if (segs.length === 3 && segs[0] >= 9 || segs[0] === 8 && segs[1] >= 10) return true;
		return false;
	};
	exports.isWindows = (options) => {
		if (options && typeof options.windows === "boolean") return options.windows;
		return win32 === true || path.sep === "\\";
	};
	exports.escapeLast = (input, char, lastIdx) => {
		const idx = input.lastIndexOf(char, lastIdx);
		if (idx === -1) return input;
		if (input[idx - 1] === "\\") return exports.escapeLast(input, char, idx - 1);
		return `${input.slice(0, idx)}\\${input.slice(idx)}`;
	};
	exports.removePrefix = (input, state = {}) => {
		let output = input;
		if (output.startsWith("./")) {
			output = output.slice(2);
			state.prefix = "./";
		}
		return output;
	};
	exports.wrapOutput = (input, state = {}, options = {}) => {
		let output = `${options.contains ? "" : "^"}(?:${input})${options.contains ? "" : "$"}`;
		if (state.negated === true) output = `(?:^(?!${output}).*$)`;
		return output;
	};
}));
// node_modules/.pnpm/picomatch@2.3.2/node_modules/picomatch/lib/scan.js
var require_scan = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const utils = require_utils$2();
	const { CHAR_ASTERISK, CHAR_AT, CHAR_BACKWARD_SLASH, CHAR_COMMA, CHAR_DOT, CHAR_EXCLAMATION_MARK, CHAR_FORWARD_SLASH, CHAR_LEFT_CURLY_BRACE, CHAR_LEFT_PARENTHESES, CHAR_LEFT_SQUARE_BRACKET, CHAR_PLUS, CHAR_QUESTION_MARK, CHAR_RIGHT_CURLY_BRACE, CHAR_RIGHT_PARENTHESES, CHAR_RIGHT_SQUARE_BRACKET } = require_constants$1();
	const isPathSeparator = (code) => {
		return code === CHAR_FORWARD_SLASH || code === CHAR_BACKWARD_SLASH;
	};
	const depth = (token) => {
		if (token.isPrefix !== true) token.depth = token.isGlobstar ? 1e400 : 1;
	};
	/**
	* Quickly scans a glob pattern and returns an object with a handful of
	* useful properties, like `isGlob`, `path` (the leading non-glob, if it exists),
	* `glob` (the actual pattern), `negated` (true if the path starts with `!` but not
	* with `!(`) and `negatedExtglob` (true if the path starts with `!(`).
	*
	* ```js
	* const pm = require('picomatch');
	* console.log(pm.scan('foo/bar/*.js'));
	* { isGlob: true, input: 'foo/bar/*.js', base: 'foo/bar', glob: '*.js' }
	* ```
	* @param {String} `str`
	* @param {Object} `options`
	* @return {Object} Returns an object with tokens and regex source string.
	* @api public
	*/
	const scan = (input, options) => {
		const opts = options || {};
		const length = input.length - 1;
		const scanToEnd = opts.parts === true || opts.scanToEnd === true;
		const slashes = [];
		const tokens = [];
		const parts = [];
		let str = input;
		let index = -1;
		let start = 0;
		let lastIndex = 0;
		let isBrace = false;
		let isBracket = false;
		let isGlob = false;
		let isExtglob = false;
		let isGlobstar = false;
		let braceEscaped = false;
		let backslashes = false;
		let negated = false;
		let negatedExtglob = false;
		let finished = false;
		let braces = 0;
		let prev;
		let code;
		let token = {
			value: "",
			depth: 0,
			isGlob: false
		};
		const eos = () => index >= length;
		const peek = () => str.charCodeAt(index + 1);
		const advance = () => {
			prev = code;
			return str.charCodeAt(++index);
		};
		while (index < length) {
			code = advance();
			let next;
			if (code === CHAR_BACKWARD_SLASH) {
				backslashes = token.backslashes = true;
				code = advance();
				if (code === CHAR_LEFT_CURLY_BRACE) braceEscaped = true;
				continue;
			}
			if (braceEscaped === true || code === CHAR_LEFT_CURLY_BRACE) {
				braces++;
				while (eos() !== true && (code = advance())) {
					if (code === CHAR_BACKWARD_SLASH) {
						backslashes = token.backslashes = true;
						advance();
						continue;
					}
					if (code === CHAR_LEFT_CURLY_BRACE) {
						braces++;
						continue;
					}
					if (braceEscaped !== true && code === CHAR_DOT && (code = advance()) === CHAR_DOT) {
						isBrace = token.isBrace = true;
						isGlob = token.isGlob = true;
						finished = true;
						if (scanToEnd === true) continue;
						break;
					}
					if (braceEscaped !== true && code === CHAR_COMMA) {
						isBrace = token.isBrace = true;
						isGlob = token.isGlob = true;
						finished = true;
						if (scanToEnd === true) continue;
						break;
					}
					if (code === CHAR_RIGHT_CURLY_BRACE) {
						braces--;
						if (braces === 0) {
							braceEscaped = false;
							isBrace = token.isBrace = true;
							finished = true;
							break;
						}
					}
				}
				if (scanToEnd === true) continue;
				break;
			}
			if (code === CHAR_FORWARD_SLASH) {
				slashes.push(index);
				tokens.push(token);
				token = {
					value: "",
					depth: 0,
					isGlob: false
				};
				if (finished === true) continue;
				if (prev === CHAR_DOT && index === start + 1) {
					start += 2;
					continue;
				}
				lastIndex = index + 1;
				continue;
			}
			if (opts.noext !== true) {
				if ((code === CHAR_PLUS || code === CHAR_AT || code === CHAR_ASTERISK || code === CHAR_QUESTION_MARK || code === CHAR_EXCLAMATION_MARK) === true && peek() === CHAR_LEFT_PARENTHESES) {
					isGlob = token.isGlob = true;
					isExtglob = token.isExtglob = true;
					finished = true;
					if (code === CHAR_EXCLAMATION_MARK && index === start) negatedExtglob = true;
					if (scanToEnd === true) {
						while (eos() !== true && (code = advance())) {
							if (code === CHAR_BACKWARD_SLASH) {
								backslashes = token.backslashes = true;
								code = advance();
								continue;
							}
							if (code === CHAR_RIGHT_PARENTHESES) {
								isGlob = token.isGlob = true;
								finished = true;
								break;
							}
						}
						continue;
					}
					break;
				}
			}
			if (code === CHAR_ASTERISK) {
				if (prev === CHAR_ASTERISK) isGlobstar = token.isGlobstar = true;
				isGlob = token.isGlob = true;
				finished = true;
				if (scanToEnd === true) continue;
				break;
			}
			if (code === CHAR_QUESTION_MARK) {
				isGlob = token.isGlob = true;
				finished = true;
				if (scanToEnd === true) continue;
				break;
			}
			if (code === CHAR_LEFT_SQUARE_BRACKET) {
				while (eos() !== true && (next = advance())) {
					if (next === CHAR_BACKWARD_SLASH) {
						backslashes = token.backslashes = true;
						advance();
						continue;
					}
					if (next === CHAR_RIGHT_SQUARE_BRACKET) {
						isBracket = token.isBracket = true;
						isGlob = token.isGlob = true;
						finished = true;
						break;
					}
				}
				if (scanToEnd === true) continue;
				break;
			}
			if (opts.nonegate !== true && code === CHAR_EXCLAMATION_MARK && index === start) {
				negated = token.negated = true;
				start++;
				continue;
			}
			if (opts.noparen !== true && code === CHAR_LEFT_PARENTHESES) {
				isGlob = token.isGlob = true;
				if (scanToEnd === true) {
					while (eos() !== true && (code = advance())) {
						if (code === CHAR_LEFT_PARENTHESES) {
							backslashes = token.backslashes = true;
							code = advance();
							continue;
						}
						if (code === CHAR_RIGHT_PARENTHESES) {
							finished = true;
							break;
						}
					}
					continue;
				}
				break;
			}
			if (isGlob === true) {
				finished = true;
				if (scanToEnd === true) continue;
				break;
			}
		}
		if (opts.noext === true) {
			isExtglob = false;
			isGlob = false;
		}
		let base = str;
		let prefix = "";
		let glob = "";
		if (start > 0) {
			prefix = str.slice(0, start);
			str = str.slice(start);
			lastIndex -= start;
		}
		if (base && isGlob === true && lastIndex > 0) {
			base = str.slice(0, lastIndex);
			glob = str.slice(lastIndex);
		} else if (isGlob === true) {
			base = "";
			glob = str;
		} else base = str;
		if (base && base !== "" && base !== "/" && base !== str) {
			if (isPathSeparator(base.charCodeAt(base.length - 1))) base = base.slice(0, -1);
		}
		if (opts.unescape === true) {
			if (glob) glob = utils.removeBackslashes(glob);
			if (base && backslashes === true) base = utils.removeBackslashes(base);
		}
		const state = {
			prefix,
			input,
			start,
			base,
			glob,
			isBrace,
			isBracket,
			isGlob,
			isExtglob,
			isGlobstar,
			negated,
			negatedExtglob
		};
		if (opts.tokens === true) {
			state.maxDepth = 0;
			if (!isPathSeparator(code)) tokens.push(token);
			state.tokens = tokens;
		}
		if (opts.parts === true || opts.tokens === true) {
			let prevIndex;
			for (let idx = 0; idx < slashes.length; idx++) {
				const n = prevIndex ? prevIndex + 1 : start;
				const i = slashes[idx];
				const value = input.slice(n, i);
				if (opts.tokens) {
					if (idx === 0 && start !== 0) {
						tokens[idx].isPrefix = true;
						tokens[idx].value = prefix;
					} else tokens[idx].value = value;
					depth(tokens[idx]);
					state.maxDepth += tokens[idx].depth;
				}
				if (idx !== 0 || value !== "") parts.push(value);
				prevIndex = i;
			}
			if (prevIndex && prevIndex + 1 < input.length) {
				const value = input.slice(prevIndex + 1);
				parts.push(value);
				if (opts.tokens) {
					tokens[tokens.length - 1].value = value;
					depth(tokens[tokens.length - 1]);
					state.maxDepth += tokens[tokens.length - 1].depth;
				}
			}
			state.slashes = slashes;
			state.parts = parts;
		}
		return state;
	};
	module.exports = scan;
}));
// node_modules/.pnpm/picomatch@2.3.2/node_modules/picomatch/lib/parse.js
var require_parse = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const constants = require_constants$1();
	const utils = require_utils$2();
	/**
	* Constants
	*/
	const { MAX_LENGTH, POSIX_REGEX_SOURCE, REGEX_NON_SPECIAL_CHARS, REGEX_SPECIAL_CHARS_BACKREF, REPLACEMENTS } = constants;
	/**
	* Helpers
	*/
	const expandRange = (args, options) => {
		if (typeof options.expandRange === "function") return options.expandRange(...args, options);
		args.sort();
		const value = `[${args.join("-")}]`;
		try {
			new RegExp(value);
		} catch (ex) {
			return args.map((v) => utils.escapeRegex(v)).join("..");
		}
		return value;
	};
	/**
	* Create the message for a syntax error
	*/
	const syntaxError = (type, char) => {
		return `Missing ${type}: "${char}" - use "\\\\${char}" to match literal characters`;
	};
	const splitTopLevel = (input) => {
		const parts = [];
		let bracket = 0;
		let paren = 0;
		let quote = 0;
		let value = "";
		let escaped = false;
		for (const ch of input) {
			if (escaped === true) {
				value += ch;
				escaped = false;
				continue;
			}
			if (ch === "\\") {
				value += ch;
				escaped = true;
				continue;
			}
			if (ch === "\"") {
				quote = quote === 1 ? 0 : 1;
				value += ch;
				continue;
			}
			if (quote === 0) {
				if (ch === "[") bracket++;
				else if (ch === "]" && bracket > 0) bracket--;
				else if (bracket === 0) {
					if (ch === "(") paren++;
					else if (ch === ")" && paren > 0) paren--;
					else if (ch === "|" && paren === 0) {
						parts.push(value);
						value = "";
						continue;
					}
				}
			}
			value += ch;
		}
		parts.push(value);
		return parts;
	};
	const isPlainBranch = (branch) => {
		let escaped = false;
		for (const ch of branch) {
			if (escaped === true) {
				escaped = false;
				continue;
			}
			if (ch === "\\") {
				escaped = true;
				continue;
			}
			if (/[?*+@!()[\]{}]/.test(ch)) return false;
		}
		return true;
	};
	const normalizeSimpleBranch = (branch) => {
		let value = branch.trim();
		let changed = true;
		while (changed === true) {
			changed = false;
			if (/^@\([^\\()[\]{}|]+\)$/.test(value)) {
				value = value.slice(2, -1);
				changed = true;
			}
		}
		if (!isPlainBranch(value)) return;
		return value.replace(/\\(.)/g, "$1");
	};
	const hasRepeatedCharPrefixOverlap = (branches) => {
		const values = branches.map(normalizeSimpleBranch).filter(Boolean);
		for (let i = 0; i < values.length; i++) for (let j = i + 1; j < values.length; j++) {
			const a = values[i];
			const b = values[j];
			const char = a[0];
			if (!char || a !== char.repeat(a.length) || b !== char.repeat(b.length)) continue;
			if (a === b || a.startsWith(b) || b.startsWith(a)) return true;
		}
		return false;
	};
	const parseRepeatedExtglob = (pattern, requireEnd = true) => {
		if (pattern[0] !== "+" && pattern[0] !== "*" || pattern[1] !== "(") return;
		let bracket = 0;
		let paren = 0;
		let quote = 0;
		let escaped = false;
		for (let i = 1; i < pattern.length; i++) {
			const ch = pattern[i];
			if (escaped === true) {
				escaped = false;
				continue;
			}
			if (ch === "\\") {
				escaped = true;
				continue;
			}
			if (ch === "\"") {
				quote = quote === 1 ? 0 : 1;
				continue;
			}
			if (quote === 1) continue;
			if (ch === "[") {
				bracket++;
				continue;
			}
			if (ch === "]" && bracket > 0) {
				bracket--;
				continue;
			}
			if (bracket > 0) continue;
			if (ch === "(") {
				paren++;
				continue;
			}
			if (ch === ")") {
				paren--;
				if (paren === 0) {
					if (requireEnd === true && i !== pattern.length - 1) return;
					return {
						type: pattern[0],
						body: pattern.slice(2, i),
						end: i
					};
				}
			}
		}
	};
	const getStarExtglobSequenceOutput = (pattern) => {
		let index = 0;
		const chars = [];
		while (index < pattern.length) {
			const match = parseRepeatedExtglob(pattern.slice(index), false);
			if (!match || match.type !== "*") return;
			const branches = splitTopLevel(match.body).map((branch) => branch.trim());
			if (branches.length !== 1) return;
			const branch = normalizeSimpleBranch(branches[0]);
			if (!branch || branch.length !== 1) return;
			chars.push(branch);
			index += match.end + 1;
		}
		if (chars.length < 1) return;
		return `${chars.length === 1 ? utils.escapeRegex(chars[0]) : `[${chars.map((ch) => utils.escapeRegex(ch)).join("")}]`}*`;
	};
	const repeatedExtglobRecursion = (pattern) => {
		let depth = 0;
		let value = pattern.trim();
		let match = parseRepeatedExtglob(value);
		while (match) {
			depth++;
			value = match.body.trim();
			match = parseRepeatedExtglob(value);
		}
		return depth;
	};
	const analyzeRepeatedExtglob = (body, options) => {
		if (options.maxExtglobRecursion === false) return { risky: false };
		const max = typeof options.maxExtglobRecursion === "number" ? options.maxExtglobRecursion : constants.DEFAULT_MAX_EXTGLOB_RECURSION;
		const branches = splitTopLevel(body).map((branch) => branch.trim());
		if (branches.length > 1) {
			if (branches.some((branch) => branch === "") || branches.some((branch) => /^[*?]+$/.test(branch)) || hasRepeatedCharPrefixOverlap(branches)) return { risky: true };
		}
		for (const branch of branches) {
			const safeOutput = getStarExtglobSequenceOutput(branch);
			if (safeOutput) return {
				risky: true,
				safeOutput
			};
			if (repeatedExtglobRecursion(branch) > max) return { risky: true };
		}
		return { risky: false };
	};
	/**
	* Parse the given input string.
	* @param {String} input
	* @param {Object} options
	* @return {Object}
	*/
	const parse = (input, options) => {
		if (typeof input !== "string") throw new TypeError("Expected a string");
		input = REPLACEMENTS[input] || input;
		const opts = { ...options };
		const max = typeof opts.maxLength === "number" ? Math.min(MAX_LENGTH, opts.maxLength) : MAX_LENGTH;
		let len = input.length;
		if (len > max) throw new SyntaxError(`Input length: ${len}, exceeds maximum allowed length: ${max}`);
		const bos = {
			type: "bos",
			value: "",
			output: opts.prepend || ""
		};
		const tokens = [bos];
		const capture = opts.capture ? "" : "?:";
		const win32 = utils.isWindows(options);
		const PLATFORM_CHARS = constants.globChars(win32);
		const EXTGLOB_CHARS = constants.extglobChars(PLATFORM_CHARS);
		const { DOT_LITERAL, PLUS_LITERAL, SLASH_LITERAL, ONE_CHAR, DOTS_SLASH, NO_DOT, NO_DOT_SLASH, NO_DOTS_SLASH, QMARK, QMARK_NO_DOT, STAR, START_ANCHOR } = PLATFORM_CHARS;
		const globstar = (opts) => {
			return `(${capture}(?:(?!${START_ANCHOR}${opts.dot ? DOTS_SLASH : DOT_LITERAL}).)*?)`;
		};
		const nodot = opts.dot ? "" : NO_DOT;
		const qmarkNoDot = opts.dot ? QMARK : QMARK_NO_DOT;
		let star = opts.bash === true ? globstar(opts) : STAR;
		if (opts.capture) star = `(${star})`;
		if (typeof opts.noext === "boolean") opts.noextglob = opts.noext;
		const state = {
			input,
			index: -1,
			start: 0,
			dot: opts.dot === true,
			consumed: "",
			output: "",
			prefix: "",
			backtrack: false,
			negated: false,
			brackets: 0,
			braces: 0,
			parens: 0,
			quotes: 0,
			globstar: false,
			tokens
		};
		input = utils.removePrefix(input, state);
		len = input.length;
		const extglobs = [];
		const braces = [];
		const stack = [];
		let prev = bos;
		let value;
		/**
		* Tokenizing helpers
		*/
		const eos = () => state.index === len - 1;
		const peek = state.peek = (n = 1) => input[state.index + n];
		const advance = state.advance = () => input[++state.index] || "";
		const remaining = () => input.slice(state.index + 1);
		const consume = (value = "", num = 0) => {
			state.consumed += value;
			state.index += num;
		};
		const append = (token) => {
			state.output += token.output != null ? token.output : token.value;
			consume(token.value);
		};
		const negate = () => {
			let count = 1;
			while (peek() === "!" && (peek(2) !== "(" || peek(3) === "?")) {
				advance();
				state.start++;
				count++;
			}
			if (count % 2 === 0) return false;
			state.negated = true;
			state.start++;
			return true;
		};
		const increment = (type) => {
			state[type]++;
			stack.push(type);
		};
		const decrement = (type) => {
			state[type]--;
			stack.pop();
		};
		/**
		* Push tokens onto the tokens array. This helper speeds up
		* tokenizing by 1) helping us avoid backtracking as much as possible,
		* and 2) helping us avoid creating extra tokens when consecutive
		* characters are plain text. This improves performance and simplifies
		* lookbehinds.
		*/
		const push = (tok) => {
			if (prev.type === "globstar") {
				const isBrace = state.braces > 0 && (tok.type === "comma" || tok.type === "brace");
				const isExtglob = tok.extglob === true || extglobs.length && (tok.type === "pipe" || tok.type === "paren");
				if (tok.type !== "slash" && tok.type !== "paren" && !isBrace && !isExtglob) {
					state.output = state.output.slice(0, -prev.output.length);
					prev.type = "star";
					prev.value = "*";
					prev.output = star;
					state.output += prev.output;
				}
			}
			if (extglobs.length && tok.type !== "paren") extglobs[extglobs.length - 1].inner += tok.value;
			if (tok.value || tok.output) append(tok);
			if (prev && prev.type === "text" && tok.type === "text") {
				prev.value += tok.value;
				prev.output = (prev.output || "") + tok.value;
				return;
			}
			tok.prev = prev;
			tokens.push(tok);
			prev = tok;
		};
		const extglobOpen = (type, value) => {
			const token = {
				...EXTGLOB_CHARS[value],
				conditions: 1,
				inner: ""
			};
			token.prev = prev;
			token.parens = state.parens;
			token.output = state.output;
			token.startIndex = state.index;
			token.tokensIndex = tokens.length;
			const output = (opts.capture ? "(" : "") + token.open;
			increment("parens");
			push({
				type,
				value,
				output: state.output ? "" : ONE_CHAR
			});
			push({
				type: "paren",
				extglob: true,
				value: advance(),
				output
			});
			extglobs.push(token);
		};
		const extglobClose = (token) => {
			const literal = input.slice(token.startIndex, state.index + 1);
			const body = input.slice(token.startIndex + 2, state.index);
			const analysis = analyzeRepeatedExtglob(body, opts);
			if ((token.type === "plus" || token.type === "star") && analysis.risky) {
				const safeOutput = analysis.safeOutput ? (token.output ? "" : ONE_CHAR) + (opts.capture ? `(${analysis.safeOutput})` : analysis.safeOutput) : void 0;
				const open = tokens[token.tokensIndex];
				open.type = "text";
				open.value = literal;
				open.output = safeOutput || utils.escapeRegex(literal);
				for (let i = token.tokensIndex + 1; i < tokens.length; i++) {
					tokens[i].value = "";
					tokens[i].output = "";
					delete tokens[i].suffix;
				}
				state.output = token.output + open.output;
				state.backtrack = true;
				push({
					type: "paren",
					extglob: true,
					value,
					output: ""
				});
				decrement("parens");
				return;
			}
			let output = token.close + (opts.capture ? ")" : "");
			let rest;
			if (token.type === "negate") {
				let extglobStar = star;
				if (token.inner && token.inner.length > 1 && token.inner.includes("/")) extglobStar = globstar(opts);
				if (extglobStar !== star || eos() || /^\)+$/.test(remaining())) output = token.close = `)$))${extglobStar}`;
				if (token.inner.includes("*") && (rest = remaining()) && /^\.[^\\/.]+$/.test(rest)) output = token.close = `)${parse(rest, {
					...options,
					fastpaths: false
				}).output})${extglobStar})`;
				if (token.prev.type === "bos") state.negatedExtglob = true;
			}
			push({
				type: "paren",
				extglob: true,
				value,
				output
			});
			decrement("parens");
		};
		/**
		* Fast paths
		*/
		if (opts.fastpaths !== false && !/(^[*!]|[/()[\]{}"])/.test(input)) {
			let backslashes = false;
			let output = input.replace(REGEX_SPECIAL_CHARS_BACKREF, (m, esc, chars, first, rest, index) => {
				if (first === "\\") {
					backslashes = true;
					return m;
				}
				if (first === "?") {
					if (esc) return esc + first + (rest ? QMARK.repeat(rest.length) : "");
					if (index === 0) return qmarkNoDot + (rest ? QMARK.repeat(rest.length) : "");
					return QMARK.repeat(chars.length);
				}
				if (first === ".") return DOT_LITERAL.repeat(chars.length);
				if (first === "*") {
					if (esc) return esc + first + (rest ? star : "");
					return star;
				}
				return esc ? m : `\\${m}`;
			});
			if (backslashes === true) {
				if (opts.unescape === true) output = output.replace(/\\/g, "");
				else output = output.replace(/\\+/g, (m) => {
					return m.length % 2 === 0 ? "\\\\" : m ? "\\" : "";
				});
			}
			if (output === input && opts.contains === true) {
				state.output = input;
				return state;
			}
			state.output = utils.wrapOutput(output, state, options);
			return state;
		}
		/**
		* Tokenize input until we reach end-of-string
		*/
		while (!eos()) {
			value = advance();
			if (value === "\0") continue;
			/**
			* Escaped characters
			*/
			if (value === "\\") {
				const next = peek();
				if (next === "/" && opts.bash !== true) continue;
				if (next === "." || next === ";") continue;
				if (!next) {
					value += "\\";
					push({
						type: "text",
						value
					});
					continue;
				}
				const match = /^\\+/.exec(remaining());
				let slashes = 0;
				if (match && match[0].length > 2) {
					slashes = match[0].length;
					state.index += slashes;
					if (slashes % 2 !== 0) value += "\\";
				}
				if (opts.unescape === true) value = advance();
				else value += advance();
				if (state.brackets === 0) {
					push({
						type: "text",
						value
					});
					continue;
				}
			}
			/**
			* If we're inside a regex character class, continue
			* until we reach the closing bracket.
			*/
			if (state.brackets > 0 && (value !== "]" || prev.value === "[" || prev.value === "[^")) {
				if (opts.posix !== false && value === ":") {
					const inner = prev.value.slice(1);
					if (inner.includes("[")) {
						prev.posix = true;
						if (inner.includes(":")) {
							const idx = prev.value.lastIndexOf("[");
							const pre = prev.value.slice(0, idx);
							const rest = prev.value.slice(idx + 2);
							const posix = POSIX_REGEX_SOURCE[rest];
							if (posix) {
								prev.value = pre + posix;
								state.backtrack = true;
								advance();
								if (!bos.output && tokens.indexOf(prev) === 1) bos.output = ONE_CHAR;
								continue;
							}
						}
					}
				}
				if (value === "[" && peek() !== ":" || value === "-" && peek() === "]") value = `\\${value}`;
				if (value === "]" && (prev.value === "[" || prev.value === "[^")) value = `\\${value}`;
				if (opts.posix === true && value === "!" && prev.value === "[") value = "^";
				prev.value += value;
				append({ value });
				continue;
			}
			/**
			* If we're inside a quoted string, continue
			* until we reach the closing double quote.
			*/
			if (state.quotes === 1 && value !== "\"") {
				value = utils.escapeRegex(value);
				prev.value += value;
				append({ value });
				continue;
			}
			/**
			* Double quotes
			*/
			if (value === "\"") {
				state.quotes = state.quotes === 1 ? 0 : 1;
				if (opts.keepQuotes === true) push({
					type: "text",
					value
				});
				continue;
			}
			/**
			* Parentheses
			*/
			if (value === "(") {
				increment("parens");
				push({
					type: "paren",
					value
				});
				continue;
			}
			if (value === ")") {
				if (state.parens === 0 && opts.strictBrackets === true) throw new SyntaxError(syntaxError("opening", "("));
				const extglob = extglobs[extglobs.length - 1];
				if (extglob && state.parens === extglob.parens + 1) {
					extglobClose(extglobs.pop());
					continue;
				}
				push({
					type: "paren",
					value,
					output: state.parens ? ")" : "\\)"
				});
				decrement("parens");
				continue;
			}
			/**
			* Square brackets
			*/
			if (value === "[") {
				if (opts.nobracket === true || !remaining().includes("]")) {
					if (opts.nobracket !== true && opts.strictBrackets === true) throw new SyntaxError(syntaxError("closing", "]"));
					value = `\\${value}`;
				} else increment("brackets");
				push({
					type: "bracket",
					value
				});
				continue;
			}
			if (value === "]") {
				if (opts.nobracket === true || prev && prev.type === "bracket" && prev.value.length === 1) {
					push({
						type: "text",
						value,
						output: `\\${value}`
					});
					continue;
				}
				if (state.brackets === 0) {
					if (opts.strictBrackets === true) throw new SyntaxError(syntaxError("opening", "["));
					push({
						type: "text",
						value,
						output: `\\${value}`
					});
					continue;
				}
				decrement("brackets");
				const prevValue = prev.value.slice(1);
				if (prev.posix !== true && prevValue[0] === "^" && !prevValue.includes("/")) value = `/${value}`;
				prev.value += value;
				append({ value });
				if (opts.literalBrackets === false || utils.hasRegexChars(prevValue)) continue;
				const escaped = utils.escapeRegex(prev.value);
				state.output = state.output.slice(0, -prev.value.length);
				if (opts.literalBrackets === true) {
					state.output += escaped;
					prev.value = escaped;
					continue;
				}
				prev.value = `(${capture}${escaped}|${prev.value})`;
				state.output += prev.value;
				continue;
			}
			/**
			* Braces
			*/
			if (value === "{" && opts.nobrace !== true) {
				increment("braces");
				const open = {
					type: "brace",
					value,
					output: "(",
					outputIndex: state.output.length,
					tokensIndex: state.tokens.length
				};
				braces.push(open);
				push(open);
				continue;
			}
			if (value === "}") {
				const brace = braces[braces.length - 1];
				if (opts.nobrace === true || !brace) {
					push({
						type: "text",
						value,
						output: value
					});
					continue;
				}
				let output = ")";
				if (brace.dots === true) {
					const arr = tokens.slice();
					const range = [];
					for (let i = arr.length - 1; i >= 0; i--) {
						tokens.pop();
						if (arr[i].type === "brace") break;
						if (arr[i].type !== "dots") range.unshift(arr[i].value);
					}
					output = expandRange(range, opts);
					state.backtrack = true;
				}
				if (brace.comma !== true && brace.dots !== true) {
					const out = state.output.slice(0, brace.outputIndex);
					const toks = state.tokens.slice(brace.tokensIndex);
					brace.value = brace.output = "\\{";
					value = output = "\\}";
					state.output = out;
					for (const t of toks) state.output += t.output || t.value;
				}
				push({
					type: "brace",
					value,
					output
				});
				decrement("braces");
				braces.pop();
				continue;
			}
			/**
			* Pipes
			*/
			if (value === "|") {
				if (extglobs.length > 0) extglobs[extglobs.length - 1].conditions++;
				push({
					type: "text",
					value
				});
				continue;
			}
			/**
			* Commas
			*/
			if (value === ",") {
				let output = value;
				const brace = braces[braces.length - 1];
				if (brace && stack[stack.length - 1] === "braces") {
					brace.comma = true;
					output = "|";
				}
				push({
					type: "comma",
					value,
					output
				});
				continue;
			}
			/**
			* Slashes
			*/
			if (value === "/") {
				if (prev.type === "dot" && state.index === state.start + 1) {
					state.start = state.index + 1;
					state.consumed = "";
					state.output = "";
					tokens.pop();
					prev = bos;
					continue;
				}
				push({
					type: "slash",
					value,
					output: SLASH_LITERAL
				});
				continue;
			}
			/**
			* Dots
			*/
			if (value === ".") {
				if (state.braces > 0 && prev.type === "dot") {
					if (prev.value === ".") prev.output = DOT_LITERAL;
					const brace = braces[braces.length - 1];
					prev.type = "dots";
					prev.output += value;
					prev.value += value;
					brace.dots = true;
					continue;
				}
				if (state.braces + state.parens === 0 && prev.type !== "bos" && prev.type !== "slash") {
					push({
						type: "text",
						value,
						output: DOT_LITERAL
					});
					continue;
				}
				push({
					type: "dot",
					value,
					output: DOT_LITERAL
				});
				continue;
			}
			/**
			* Question marks
			*/
			if (value === "?") {
				if (!(prev && prev.value === "(") && opts.noextglob !== true && peek() === "(" && peek(2) !== "?") {
					extglobOpen("qmark", value);
					continue;
				}
				if (prev && prev.type === "paren") {
					const next = peek();
					let output = value;
					if (next === "<" && !utils.supportsLookbehinds()) throw new Error("Node.js v10 or higher is required for regex lookbehinds");
					if (prev.value === "(" && !/[!=<:]/.test(next) || next === "<" && !/<([!=]|\w+>)/.test(remaining())) output = `\\${value}`;
					push({
						type: "text",
						value,
						output
					});
					continue;
				}
				if (opts.dot !== true && (prev.type === "slash" || prev.type === "bos")) {
					push({
						type: "qmark",
						value,
						output: QMARK_NO_DOT
					});
					continue;
				}
				push({
					type: "qmark",
					value,
					output: QMARK
				});
				continue;
			}
			/**
			* Exclamation
			*/
			if (value === "!") {
				if (opts.noextglob !== true && peek() === "(") {
					if (peek(2) !== "?" || !/[!=<:]/.test(peek(3))) {
						extglobOpen("negate", value);
						continue;
					}
				}
				if (opts.nonegate !== true && state.index === 0) {
					negate();
					continue;
				}
			}
			/**
			* Plus
			*/
			if (value === "+") {
				if (opts.noextglob !== true && peek() === "(" && peek(2) !== "?") {
					extglobOpen("plus", value);
					continue;
				}
				if (prev && prev.value === "(" || opts.regex === false) {
					push({
						type: "plus",
						value,
						output: PLUS_LITERAL
					});
					continue;
				}
				if (prev && (prev.type === "bracket" || prev.type === "paren" || prev.type === "brace") || state.parens > 0) {
					push({
						type: "plus",
						value
					});
					continue;
				}
				push({
					type: "plus",
					value: PLUS_LITERAL
				});
				continue;
			}
			/**
			* Plain text
			*/
			if (value === "@") {
				if (opts.noextglob !== true && peek() === "(" && peek(2) !== "?") {
					push({
						type: "at",
						extglob: true,
						value,
						output: ""
					});
					continue;
				}
				push({
					type: "text",
					value
				});
				continue;
			}
			/**
			* Plain text
			*/
			if (value !== "*") {
				if (value === "$" || value === "^") value = `\\${value}`;
				const match = REGEX_NON_SPECIAL_CHARS.exec(remaining());
				if (match) {
					value += match[0];
					state.index += match[0].length;
				}
				push({
					type: "text",
					value
				});
				continue;
			}
			/**
			* Stars
			*/
			if (prev && (prev.type === "globstar" || prev.star === true)) {
				prev.type = "star";
				prev.star = true;
				prev.value += value;
				prev.output = star;
				state.backtrack = true;
				state.globstar = true;
				consume(value);
				continue;
			}
			let rest = remaining();
			if (opts.noextglob !== true && /^\([^?]/.test(rest)) {
				extglobOpen("star", value);
				continue;
			}
			if (prev.type === "star") {
				if (opts.noglobstar === true) {
					consume(value);
					continue;
				}
				const prior = prev.prev;
				const before = prior.prev;
				const isStart = prior.type === "slash" || prior.type === "bos";
				const afterStar = before && (before.type === "star" || before.type === "globstar");
				if (opts.bash === true && (!isStart || rest[0] && rest[0] !== "/")) {
					push({
						type: "star",
						value,
						output: ""
					});
					continue;
				}
				const isBrace = state.braces > 0 && (prior.type === "comma" || prior.type === "brace");
				const isExtglob = extglobs.length && (prior.type === "pipe" || prior.type === "paren");
				if (!isStart && prior.type !== "paren" && !isBrace && !isExtglob) {
					push({
						type: "star",
						value,
						output: ""
					});
					continue;
				}
				while (rest.slice(0, 3) === "/**") {
					const after = input[state.index + 4];
					if (after && after !== "/") break;
					rest = rest.slice(3);
					consume("/**", 3);
				}
				if (prior.type === "bos" && eos()) {
					prev.type = "globstar";
					prev.value += value;
					prev.output = globstar(opts);
					state.output = prev.output;
					state.globstar = true;
					consume(value);
					continue;
				}
				if (prior.type === "slash" && prior.prev.type !== "bos" && !afterStar && eos()) {
					state.output = state.output.slice(0, -(prior.output + prev.output).length);
					prior.output = `(?:${prior.output}`;
					prev.type = "globstar";
					prev.output = globstar(opts) + (opts.strictSlashes ? ")" : "|$)");
					prev.value += value;
					state.globstar = true;
					state.output += prior.output + prev.output;
					consume(value);
					continue;
				}
				if (prior.type === "slash" && prior.prev.type !== "bos" && rest[0] === "/") {
					const end = rest[1] !== void 0 ? "|$" : "";
					state.output = state.output.slice(0, -(prior.output + prev.output).length);
					prior.output = `(?:${prior.output}`;
					prev.type = "globstar";
					prev.output = `${globstar(opts)}${SLASH_LITERAL}|${SLASH_LITERAL}${end})`;
					prev.value += value;
					state.output += prior.output + prev.output;
					state.globstar = true;
					consume(value + advance());
					push({
						type: "slash",
						value: "/",
						output: ""
					});
					continue;
				}
				if (prior.type === "bos" && rest[0] === "/") {
					prev.type = "globstar";
					prev.value += value;
					prev.output = `(?:^|${SLASH_LITERAL}|${globstar(opts)}${SLASH_LITERAL})`;
					state.output = prev.output;
					state.globstar = true;
					consume(value + advance());
					push({
						type: "slash",
						value: "/",
						output: ""
					});
					continue;
				}
				state.output = state.output.slice(0, -prev.output.length);
				prev.type = "globstar";
				prev.output = globstar(opts);
				prev.value += value;
				state.output += prev.output;
				state.globstar = true;
				consume(value);
				continue;
			}
			const token = {
				type: "star",
				value,
				output: star
			};
			if (opts.bash === true) {
				token.output = ".*?";
				if (prev.type === "bos" || prev.type === "slash") token.output = nodot + token.output;
				push(token);
				continue;
			}
			if (prev && (prev.type === "bracket" || prev.type === "paren") && opts.regex === true) {
				token.output = value;
				push(token);
				continue;
			}
			if (state.index === state.start || prev.type === "slash" || prev.type === "dot") {
				if (prev.type === "dot") {
					state.output += NO_DOT_SLASH;
					prev.output += NO_DOT_SLASH;
				} else if (opts.dot === true) {
					state.output += NO_DOTS_SLASH;
					prev.output += NO_DOTS_SLASH;
				} else {
					state.output += nodot;
					prev.output += nodot;
				}
				if (peek() !== "*") {
					state.output += ONE_CHAR;
					prev.output += ONE_CHAR;
				}
			}
			push(token);
		}
		while (state.brackets > 0) {
			if (opts.strictBrackets === true) throw new SyntaxError(syntaxError("closing", "]"));
			state.output = utils.escapeLast(state.output, "[");
			decrement("brackets");
		}
		while (state.parens > 0) {
			if (opts.strictBrackets === true) throw new SyntaxError(syntaxError("closing", ")"));
			state.output = utils.escapeLast(state.output, "(");
			decrement("parens");
		}
		while (state.braces > 0) {
			if (opts.strictBrackets === true) throw new SyntaxError(syntaxError("closing", "}"));
			state.output = utils.escapeLast(state.output, "{");
			decrement("braces");
		}
		if (opts.strictSlashes !== true && (prev.type === "star" || prev.type === "bracket")) push({
			type: "maybe_slash",
			value: "",
			output: `${SLASH_LITERAL}?`
		});
		if (state.backtrack === true) {
			state.output = "";
			for (const token of state.tokens) {
				state.output += token.output != null ? token.output : token.value;
				if (token.suffix) state.output += token.suffix;
			}
		}
		return state;
	};
	/**
	* Fast paths for creating regular expressions for common glob patterns.
	* This can significantly speed up processing and has very little downside
	* impact when none of the fast paths match.
	*/
	parse.fastpaths = (input, options) => {
		const opts = { ...options };
		const max = typeof opts.maxLength === "number" ? Math.min(MAX_LENGTH, opts.maxLength) : MAX_LENGTH;
		const len = input.length;
		if (len > max) throw new SyntaxError(`Input length: ${len}, exceeds maximum allowed length: ${max}`);
		input = REPLACEMENTS[input] || input;
		const win32 = utils.isWindows(options);
		const { DOT_LITERAL, SLASH_LITERAL, ONE_CHAR, DOTS_SLASH, NO_DOT, NO_DOTS, NO_DOTS_SLASH, STAR, START_ANCHOR } = constants.globChars(win32);
		const nodot = opts.dot ? NO_DOTS : NO_DOT;
		const slashDot = opts.dot ? NO_DOTS_SLASH : NO_DOT;
		const capture = opts.capture ? "" : "?:";
		const state = {
			negated: false,
			prefix: ""
		};
		let star = opts.bash === true ? ".*?" : STAR;
		if (opts.capture) star = `(${star})`;
		const globstar = (opts) => {
			if (opts.noglobstar === true) return star;
			return `(${capture}(?:(?!${START_ANCHOR}${opts.dot ? DOTS_SLASH : DOT_LITERAL}).)*?)`;
		};
		const create = (str) => {
			switch (str) {
				case "*": return `${nodot}${ONE_CHAR}${star}`;
				case ".*": return `${DOT_LITERAL}${ONE_CHAR}${star}`;
				case "*.*": return `${nodot}${star}${DOT_LITERAL}${ONE_CHAR}${star}`;
				case "*/*": return `${nodot}${star}${SLASH_LITERAL}${ONE_CHAR}${slashDot}${star}`;
				case "**": return nodot + globstar(opts);
				case "**/*": return `(?:${nodot}${globstar(opts)}${SLASH_LITERAL})?${slashDot}${ONE_CHAR}${star}`;
				case "**/*.*": return `(?:${nodot}${globstar(opts)}${SLASH_LITERAL})?${slashDot}${star}${DOT_LITERAL}${ONE_CHAR}${star}`;
				case "**/.*": return `(?:${nodot}${globstar(opts)}${SLASH_LITERAL})?${DOT_LITERAL}${ONE_CHAR}${star}`;
				default: {
					const match = /^(.*?)\.(\w+)$/.exec(str);
					if (!match) return;
					const source = create(match[1]);
					if (!source) return;
					return source + DOT_LITERAL + match[2];
				}
			}
		};
		let source = create(utils.removePrefix(input, state));
		if (source && opts.strictSlashes !== true) source += `${SLASH_LITERAL}?`;
		return source;
	};
	module.exports = parse;
}));
// node_modules/.pnpm/picomatch@2.3.2/node_modules/picomatch/lib/picomatch.js
var require_picomatch$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const path = __require("path");
	const scan = require_scan();
	const parse = require_parse();
	const utils = require_utils$2();
	const constants = require_constants$1();
	const isObject = (val) => val && typeof val === "object" && !Array.isArray(val);
	/**
	* Creates a matcher function from one or more glob patterns. The
	* returned function takes a string to match as its first argument,
	* and returns true if the string is a match. The returned matcher
	* function also takes a boolean as the second argument that, when true,
	* returns an object with additional information.
	*
	* ```js
	* const picomatch = require('picomatch');
	* // picomatch(glob[, options]);
	*
	* const isMatch = picomatch('*.!(*a)');
	* console.log(isMatch('a.a')); //=> false
	* console.log(isMatch('a.b')); //=> true
	* ```
	* @name picomatch
	* @param {String|Array} `globs` One or more glob patterns.
	* @param {Object=} `options`
	* @return {Function=} Returns a matcher function.
	* @api public
	*/
	const picomatch = (glob, options, returnState = false) => {
		if (Array.isArray(glob)) {
			const fns = glob.map((input) => picomatch(input, options, returnState));
			const arrayMatcher = (str) => {
				for (const isMatch of fns) {
					const state = isMatch(str);
					if (state) return state;
				}
				return false;
			};
			return arrayMatcher;
		}
		const isState = isObject(glob) && glob.tokens && glob.input;
		if (glob === "" || typeof glob !== "string" && !isState) throw new TypeError("Expected pattern to be a non-empty string");
		const opts = options || {};
		const posix = utils.isWindows(options);
		const regex = isState ? picomatch.compileRe(glob, options) : picomatch.makeRe(glob, options, false, true);
		const state = regex.state;
		delete regex.state;
		let isIgnored = () => false;
		if (opts.ignore) {
			const ignoreOpts = {
				...options,
				ignore: null,
				onMatch: null,
				onResult: null
			};
			isIgnored = picomatch(opts.ignore, ignoreOpts, returnState);
		}
		const matcher = (input, returnObject = false) => {
			const { isMatch, match, output } = picomatch.test(input, regex, options, {
				glob,
				posix
			});
			const result = {
				glob,
				state,
				regex,
				posix,
				input,
				output,
				match,
				isMatch
			};
			if (typeof opts.onResult === "function") opts.onResult(result);
			if (isMatch === false) {
				result.isMatch = false;
				return returnObject ? result : false;
			}
			if (isIgnored(input)) {
				if (typeof opts.onIgnore === "function") opts.onIgnore(result);
				result.isMatch = false;
				return returnObject ? result : false;
			}
			if (typeof opts.onMatch === "function") opts.onMatch(result);
			return returnObject ? result : true;
		};
		if (returnState) matcher.state = state;
		return matcher;
	};
	/**
	* Test `input` with the given `regex`. This is used by the main
	* `picomatch()` function to test the input string.
	*
	* ```js
	* const picomatch = require('picomatch');
	* // picomatch.test(input, regex[, options]);
	*
	* console.log(picomatch.test('foo/bar', /^(?:([^/]*?)\/([^/]*?))$/));
	* // { isMatch: true, match: [ 'foo/', 'foo', 'bar' ], output: 'foo/bar' }
	* ```
	* @param {String} `input` String to test.
	* @param {RegExp} `regex`
	* @return {Object} Returns an object with matching info.
	* @api public
	*/
	picomatch.test = (input, regex, options, { glob, posix } = {}) => {
		if (typeof input !== "string") throw new TypeError("Expected input to be a string");
		if (input === "") return {
			isMatch: false,
			output: ""
		};
		const opts = options || {};
		const format = opts.format || (posix ? utils.toPosixSlashes : null);
		let match = input === glob;
		let output = match && format ? format(input) : input;
		if (match === false) {
			output = format ? format(input) : input;
			match = output === glob;
		}
		if (match === false || opts.capture === true) {
			if (opts.matchBase === true || opts.basename === true) match = picomatch.matchBase(input, regex, options, posix);
			else match = regex.exec(output);
		}
		return {
			isMatch: Boolean(match),
			match,
			output
		};
	};
	/**
	* Match the basename of a filepath.
	*
	* ```js
	* const picomatch = require('picomatch');
	* // picomatch.matchBase(input, glob[, options]);
	* console.log(picomatch.matchBase('foo/bar.js', '*.js'); // true
	* ```
	* @param {String} `input` String to test.
	* @param {RegExp|String} `glob` Glob pattern or regex created by [.makeRe](#makeRe).
	* @return {Boolean}
	* @api public
	*/
	picomatch.matchBase = (input, glob, options, posix = utils.isWindows(options)) => {
		return (glob instanceof RegExp ? glob : picomatch.makeRe(glob, options)).test(path.basename(input));
	};
	/**
	* Returns true if **any** of the given glob `patterns` match the specified `string`.
	*
	* ```js
	* const picomatch = require('picomatch');
	* // picomatch.isMatch(string, patterns[, options]);
	*
	* console.log(picomatch.isMatch('a.a', ['b.*', '*.a'])); //=> true
	* console.log(picomatch.isMatch('a.a', 'b.*')); //=> false
	* ```
	* @param {String|Array} str The string to test.
	* @param {String|Array} patterns One or more glob patterns to use for matching.
	* @param {Object} [options] See available [options](#options).
	* @return {Boolean} Returns true if any patterns match `str`
	* @api public
	*/
	picomatch.isMatch = (str, patterns, options) => picomatch(patterns, options)(str);
	/**
	* Parse a glob pattern to create the source string for a regular
	* expression.
	*
	* ```js
	* const picomatch = require('picomatch');
	* const result = picomatch.parse(pattern[, options]);
	* ```
	* @param {String} `pattern`
	* @param {Object} `options`
	* @return {Object} Returns an object with useful properties and output to be used as a regex source string.
	* @api public
	*/
	picomatch.parse = (pattern, options) => {
		if (Array.isArray(pattern)) return pattern.map((p) => picomatch.parse(p, options));
		return parse(pattern, {
			...options,
			fastpaths: false
		});
	};
	/**
	* Scan a glob pattern to separate the pattern into segments.
	*
	* ```js
	* const picomatch = require('picomatch');
	* // picomatch.scan(input[, options]);
	*
	* const result = picomatch.scan('!./foo/*.js');
	* console.log(result);
	* { prefix: '!./',
	*   input: '!./foo/*.js',
	*   start: 3,
	*   base: 'foo',
	*   glob: '*.js',
	*   isBrace: false,
	*   isBracket: false,
	*   isGlob: true,
	*   isExtglob: false,
	*   isGlobstar: false,
	*   negated: true }
	* ```
	* @param {String} `input` Glob pattern to scan.
	* @param {Object} `options`
	* @return {Object} Returns an object with
	* @api public
	*/
	picomatch.scan = (input, options) => scan(input, options);
	/**
	* Compile a regular expression from the `state` object returned by the
	* [parse()](#parse) method.
	*
	* @param {Object} `state`
	* @param {Object} `options`
	* @param {Boolean} `returnOutput` Intended for implementors, this argument allows you to return the raw output from the parser.
	* @param {Boolean} `returnState` Adds the state to a `state` property on the returned regex. Useful for implementors and debugging.
	* @return {RegExp}
	* @api public
	*/
	picomatch.compileRe = (state, options, returnOutput = false, returnState = false) => {
		if (returnOutput === true) return state.output;
		const opts = options || {};
		const prepend = opts.contains ? "" : "^";
		const append = opts.contains ? "" : "$";
		let source = `${prepend}(?:${state.output})${append}`;
		if (state && state.negated === true) source = `^(?!${source}).*$`;
		const regex = picomatch.toRegex(source, options);
		if (returnState === true) regex.state = state;
		return regex;
	};
	/**
	* Create a regular expression from a parsed glob pattern.
	*
	* ```js
	* const picomatch = require('picomatch');
	* const state = picomatch.parse('*.js');
	* // picomatch.compileRe(state[, options]);
	*
	* console.log(picomatch.compileRe(state));
	* //=> /^(?:(?!\.)(?=.)[^/]*?\.js)$/
	* ```
	* @param {String} `state` The object returned from the `.parse` method.
	* @param {Object} `options`
	* @param {Boolean} `returnOutput` Implementors may use this argument to return the compiled output, instead of a regular expression. This is not exposed on the options to prevent end-users from mutating the result.
	* @param {Boolean} `returnState` Implementors may use this argument to return the state from the parsed glob with the returned regular expression.
	* @return {RegExp} Returns a regex created from the given pattern.
	* @api public
	*/
	picomatch.makeRe = (input, options = {}, returnOutput = false, returnState = false) => {
		if (!input || typeof input !== "string") throw new TypeError("Expected a non-empty string");
		let parsed = {
			negated: false,
			fastpaths: true
		};
		if (options.fastpaths !== false && (input[0] === "." || input[0] === "*")) parsed.output = parse.fastpaths(input, options);
		if (!parsed.output) parsed = parse(input, options);
		return picomatch.compileRe(parsed, options, returnOutput, returnState);
	};
	/**
	* Create a regular expression from the given regex source string.
	*
	* ```js
	* const picomatch = require('picomatch');
	* // picomatch.toRegex(source[, options]);
	*
	* const { output } = picomatch.parse('*.js');
	* console.log(picomatch.toRegex(output));
	* //=> /^(?:(?!\.)(?=.)[^/]*?\.js)$/
	* ```
	* @param {String} `source` Regular expression source string.
	* @param {Object} `options`
	* @return {RegExp}
	* @api public
	*/
	picomatch.toRegex = (source, options) => {
		try {
			const opts = options || {};
			return new RegExp(source, opts.flags || (opts.nocase ? "i" : ""));
		} catch (err) {
			if (options && options.debug === true) throw err;
			return /$^/;
		}
	};
	/**
	* Picomatch constants.
	* @return {Object}
	*/
	picomatch.constants = constants;
	/**
	* Expose "picomatch"
	*/
	module.exports = picomatch;
}));
// node_modules/.pnpm/picomatch@2.3.2/node_modules/picomatch/index.js
var require_picomatch = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_picomatch$1();
}));
// node_modules/.pnpm/micromatch@4.0.8/node_modules/micromatch/index.js
var require_micromatch = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const util = __require("util");
	const braces = require_braces();
	const picomatch = require_picomatch();
	const utils = require_utils$2();
	const isEmptyString = (v) => v === "" || v === "./";
	const hasBraces = (v) => {
		const index = v.indexOf("{");
		return index > -1 && v.indexOf("}", index) > -1;
	};
	/**
	* Returns an array of strings that match one or more glob patterns.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm(list, patterns[, options]);
	*
	* console.log(mm(['a.js', 'a.txt'], ['*.js']));
	* //=> [ 'a.js' ]
	* ```
	* @param {String|Array<string>} `list` List of strings to match.
	* @param {String|Array<string>} `patterns` One or more glob patterns to use for matching.
	* @param {Object} `options` See available [options](#options)
	* @return {Array} Returns an array of matches
	* @summary false
	* @api public
	*/
	const micromatch = (list, patterns, options) => {
		patterns = [].concat(patterns);
		list = [].concat(list);
		let omit = /* @__PURE__ */ new Set();
		let keep = /* @__PURE__ */ new Set();
		let items = /* @__PURE__ */ new Set();
		let negatives = 0;
		let onResult = (state) => {
			items.add(state.output);
			if (options && options.onResult) options.onResult(state);
		};
		for (let i = 0; i < patterns.length; i++) {
			let isMatch = picomatch(String(patterns[i]), {
				...options,
				onResult
			}, true);
			let negated = isMatch.state.negated || isMatch.state.negatedExtglob;
			if (negated) negatives++;
			for (let item of list) {
				let matched = isMatch(item, true);
				if (!(negated ? !matched.isMatch : matched.isMatch)) continue;
				if (negated) omit.add(matched.output);
				else {
					omit.delete(matched.output);
					keep.add(matched.output);
				}
			}
		}
		let matches = (negatives === patterns.length ? [...items] : [...keep]).filter((item) => !omit.has(item));
		if (options && matches.length === 0) {
			if (options.failglob === true) throw new Error(`No matches found for "${patterns.join(", ")}"`);
			if (options.nonull === true || options.nullglob === true) return options.unescape ? patterns.map((p) => p.replace(/\\/g, "")) : patterns;
		}
		return matches;
	};
	/**
	* Backwards compatibility
	*/
	micromatch.match = micromatch;
	/**
	* Returns a matcher function from the given glob `pattern` and `options`.
	* The returned function takes a string to match as its only argument and returns
	* true if the string is a match.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.matcher(pattern[, options]);
	*
	* const isMatch = mm.matcher('*.!(*a)');
	* console.log(isMatch('a.a')); //=> false
	* console.log(isMatch('a.b')); //=> true
	* ```
	* @param {String} `pattern` Glob pattern
	* @param {Object} `options`
	* @return {Function} Returns a matcher function.
	* @api public
	*/
	micromatch.matcher = (pattern, options) => picomatch(pattern, options);
	/**
	* Returns true if **any** of the given glob `patterns` match the specified `string`.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.isMatch(string, patterns[, options]);
	*
	* console.log(mm.isMatch('a.a', ['b.*', '*.a'])); //=> true
	* console.log(mm.isMatch('a.a', 'b.*')); //=> false
	* ```
	* @param {String} `str` The string to test.
	* @param {String|Array} `patterns` One or more glob patterns to use for matching.
	* @param {Object} `[options]` See available [options](#options).
	* @return {Boolean} Returns true if any patterns match `str`
	* @api public
	*/
	micromatch.isMatch = (str, patterns, options) => picomatch(patterns, options)(str);
	/**
	* Backwards compatibility
	*/
	micromatch.any = micromatch.isMatch;
	/**
	* Returns a list of strings that _**do not match any**_ of the given `patterns`.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.not(list, patterns[, options]);
	*
	* console.log(mm.not(['a.a', 'b.b', 'c.c'], '*.a'));
	* //=> ['b.b', 'c.c']
	* ```
	* @param {Array} `list` Array of strings to match.
	* @param {String|Array} `patterns` One or more glob pattern to use for matching.
	* @param {Object} `options` See available [options](#options) for changing how matches are performed
	* @return {Array} Returns an array of strings that **do not match** the given patterns.
	* @api public
	*/
	micromatch.not = (list, patterns, options = {}) => {
		patterns = [].concat(patterns).map(String);
		let result = /* @__PURE__ */ new Set();
		let items = [];
		let onResult = (state) => {
			if (options.onResult) options.onResult(state);
			items.push(state.output);
		};
		let matches = new Set(micromatch(list, patterns, {
			...options,
			onResult
		}));
		for (let item of items) if (!matches.has(item)) result.add(item);
		return [...result];
	};
	/**
	* Returns true if the given `string` contains the given pattern. Similar
	* to [.isMatch](#isMatch) but the pattern can match any part of the string.
	*
	* ```js
	* var mm = require('micromatch');
	* // mm.contains(string, pattern[, options]);
	*
	* console.log(mm.contains('aa/bb/cc', '*b'));
	* //=> true
	* console.log(mm.contains('aa/bb/cc', '*d'));
	* //=> false
	* ```
	* @param {String} `str` The string to match.
	* @param {String|Array} `patterns` Glob pattern to use for matching.
	* @param {Object} `options` See available [options](#options) for changing how matches are performed
	* @return {Boolean} Returns true if any of the patterns matches any part of `str`.
	* @api public
	*/
	micromatch.contains = (str, pattern, options) => {
		if (typeof str !== "string") throw new TypeError(`Expected a string: "${util.inspect(str)}"`);
		if (Array.isArray(pattern)) return pattern.some((p) => micromatch.contains(str, p, options));
		if (typeof pattern === "string") {
			if (isEmptyString(str) || isEmptyString(pattern)) return false;
			if (str.includes(pattern) || str.startsWith("./") && str.slice(2).includes(pattern)) return true;
		}
		return micromatch.isMatch(str, pattern, {
			...options,
			contains: true
		});
	};
	/**
	* Filter the keys of the given object with the given `glob` pattern
	* and `options`. Does not attempt to match nested keys. If you need this feature,
	* use [glob-object][] instead.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.matchKeys(object, patterns[, options]);
	*
	* const obj = { aa: 'a', ab: 'b', ac: 'c' };
	* console.log(mm.matchKeys(obj, '*b'));
	* //=> { ab: 'b' }
	* ```
	* @param {Object} `object` The object with keys to filter.
	* @param {String|Array} `patterns` One or more glob patterns to use for matching.
	* @param {Object} `options` See available [options](#options) for changing how matches are performed
	* @return {Object} Returns an object with only keys that match the given patterns.
	* @api public
	*/
	micromatch.matchKeys = (obj, patterns, options) => {
		if (!utils.isObject(obj)) throw new TypeError("Expected the first argument to be an object");
		let keys = micromatch(Object.keys(obj), patterns, options);
		let res = {};
		for (let key of keys) res[key] = obj[key];
		return res;
	};
	/**
	* Returns true if some of the strings in the given `list` match any of the given glob `patterns`.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.some(list, patterns[, options]);
	*
	* console.log(mm.some(['foo.js', 'bar.js'], ['*.js', '!foo.js']));
	* // true
	* console.log(mm.some(['foo.js'], ['*.js', '!foo.js']));
	* // false
	* ```
	* @param {String|Array} `list` The string or array of strings to test. Returns as soon as the first match is found.
	* @param {String|Array} `patterns` One or more glob patterns to use for matching.
	* @param {Object} `options` See available [options](#options) for changing how matches are performed
	* @return {Boolean} Returns true if any `patterns` matches any of the strings in `list`
	* @api public
	*/
	micromatch.some = (list, patterns, options) => {
		let items = [].concat(list);
		for (let pattern of [].concat(patterns)) {
			let isMatch = picomatch(String(pattern), options);
			if (items.some((item) => isMatch(item))) return true;
		}
		return false;
	};
	/**
	* Returns true if every string in the given `list` matches
	* any of the given glob `patterns`.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.every(list, patterns[, options]);
	*
	* console.log(mm.every('foo.js', ['foo.js']));
	* // true
	* console.log(mm.every(['foo.js', 'bar.js'], ['*.js']));
	* // true
	* console.log(mm.every(['foo.js', 'bar.js'], ['*.js', '!foo.js']));
	* // false
	* console.log(mm.every(['foo.js'], ['*.js', '!foo.js']));
	* // false
	* ```
	* @param {String|Array} `list` The string or array of strings to test.
	* @param {String|Array} `patterns` One or more glob patterns to use for matching.
	* @param {Object} `options` See available [options](#options) for changing how matches are performed
	* @return {Boolean} Returns true if all `patterns` matches all of the strings in `list`
	* @api public
	*/
	micromatch.every = (list, patterns, options) => {
		let items = [].concat(list);
		for (let pattern of [].concat(patterns)) {
			let isMatch = picomatch(String(pattern), options);
			if (!items.every((item) => isMatch(item))) return false;
		}
		return true;
	};
	/**
	* Returns true if **all** of the given `patterns` match
	* the specified string.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.all(string, patterns[, options]);
	*
	* console.log(mm.all('foo.js', ['foo.js']));
	* // true
	*
	* console.log(mm.all('foo.js', ['*.js', '!foo.js']));
	* // false
	*
	* console.log(mm.all('foo.js', ['*.js', 'foo.js']));
	* // true
	*
	* console.log(mm.all('foo.js', ['*.js', 'f*', '*o*', '*o.js']));
	* // true
	* ```
	* @param {String|Array} `str` The string to test.
	* @param {String|Array} `patterns` One or more glob patterns to use for matching.
	* @param {Object} `options` See available [options](#options) for changing how matches are performed
	* @return {Boolean} Returns true if any patterns match `str`
	* @api public
	*/
	micromatch.all = (str, patterns, options) => {
		if (typeof str !== "string") throw new TypeError(`Expected a string: "${util.inspect(str)}"`);
		return [].concat(patterns).every((p) => picomatch(p, options)(str));
	};
	/**
	* Returns an array of matches captured by `pattern` in `string, or `null` if the pattern did not match.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.capture(pattern, string[, options]);
	*
	* console.log(mm.capture('test/*.js', 'test/foo.js'));
	* //=> ['foo']
	* console.log(mm.capture('test/*.js', 'foo/bar.css'));
	* //=> null
	* ```
	* @param {String} `glob` Glob pattern to use for matching.
	* @param {String} `input` String to match
	* @param {Object} `options` See available [options](#options) for changing how matches are performed
	* @return {Array|null} Returns an array of captures if the input matches the glob pattern, otherwise `null`.
	* @api public
	*/
	micromatch.capture = (glob, input, options) => {
		let posix = utils.isWindows(options);
		let match = picomatch.makeRe(String(glob), {
			...options,
			capture: true
		}).exec(posix ? utils.toPosixSlashes(input) : input);
		if (match) return match.slice(1).map((v) => v === void 0 ? "" : v);
	};
	/**
	* Create a regular expression from the given glob `pattern`.
	*
	* ```js
	* const mm = require('micromatch');
	* // mm.makeRe(pattern[, options]);
	*
	* console.log(mm.makeRe('*.js'));
	* //=> /^(?:(\.[\\\/])?(?!\.)(?=.)[^\/]*?\.js)$/
	* ```
	* @param {String} `pattern` A glob pattern to convert to regex.
	* @param {Object} `options`
	* @return {RegExp} Returns a regex created from the given pattern.
	* @api public
	*/
	micromatch.makeRe = (...args) => picomatch.makeRe(...args);
	/**
	* Scan a glob pattern to separate the pattern into segments. Used
	* by the [split](#split) method.
	*
	* ```js
	* const mm = require('micromatch');
	* const state = mm.scan(pattern[, options]);
	* ```
	* @param {String} `pattern`
	* @param {Object} `options`
	* @return {Object} Returns an object with
	* @api public
	*/
	micromatch.scan = (...args) => picomatch.scan(...args);
	/**
	* Parse a glob pattern to create the source string for a regular
	* expression.
	*
	* ```js
	* const mm = require('micromatch');
	* const state = mm.parse(pattern[, options]);
	* ```
	* @param {String} `glob`
	* @param {Object} `options`
	* @return {Object} Returns an object with useful properties and output to be used as regex source string.
	* @api public
	*/
	micromatch.parse = (patterns, options) => {
		let res = [];
		for (let pattern of [].concat(patterns || [])) for (let str of braces(String(pattern), options)) res.push(picomatch.parse(str, options));
		return res;
	};
	/**
	* Process the given brace `pattern`.
	*
	* ```js
	* const { braces } = require('micromatch');
	* console.log(braces('foo/{a,b,c}/bar'));
	* //=> [ 'foo/(a|b|c)/bar' ]
	*
	* console.log(braces('foo/{a,b,c}/bar', { expand: true }));
	* //=> [ 'foo/a/bar', 'foo/b/bar', 'foo/c/bar' ]
	* ```
	* @param {String} `pattern` String with brace pattern to process.
	* @param {Object} `options` Any [options](#options) to change how expansion is performed. See the [braces][] library for all available options.
	* @return {Array}
	* @api public
	*/
	micromatch.braces = (pattern, options) => {
		if (typeof pattern !== "string") throw new TypeError("Expected a string");
		if (options && options.nobrace === true || !hasBraces(pattern)) return [pattern];
		return braces(pattern, options);
	};
	/**
	* Expand braces
	*/
	micromatch.braceExpand = (pattern, options) => {
		if (typeof pattern !== "string") throw new TypeError("Expected a string");
		return micromatch.braces(pattern, {
			...options,
			expand: true
		});
	};
	/**
	* Expose micromatch
	*/
	micromatch.hasBraces = hasBraces;
	module.exports = micromatch;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/pattern.js
var require_pattern = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isAbsolute = exports.partitionAbsoluteAndRelative = exports.removeDuplicateSlashes = exports.matchAny = exports.convertPatternsToRe = exports.makeRe = exports.getPatternParts = exports.expandBraceExpansion = exports.expandPatternsWithBraceExpansion = exports.isAffectDepthOfReadingPattern = exports.endsWithSlashGlobStar = exports.hasGlobStar = exports.getBaseDirectory = exports.isPatternRelatedToParentDirectory = exports.getPatternsOutsideCurrentDirectory = exports.getPatternsInsideCurrentDirectory = exports.getPositivePatterns = exports.getNegativePatterns = exports.isPositivePattern = exports.isNegativePattern = exports.convertToNegativePattern = exports.convertToPositivePattern = exports.isDynamicPattern = exports.isStaticPattern = void 0;
	const path = __require("path");
	const globParent = require_glob_parent();
	const micromatch = require_micromatch();
	const GLOBSTAR = "**";
	const ESCAPE_SYMBOL = "\\";
	const COMMON_GLOB_SYMBOLS_RE = /[*?]|^!/;
	const REGEX_CHARACTER_CLASS_SYMBOLS_RE = /\[[^[]*]/;
	const REGEX_GROUP_SYMBOLS_RE = /(?:^|[^!*+?@])\([^(]*\|[^|]*\)/;
	const GLOB_EXTENSION_SYMBOLS_RE = /[!*+?@]\([^(]*\)/;
	const BRACE_EXPANSION_SEPARATORS_RE = /,|\.\./;
	/**
	* Matches a sequence of two or more consecutive slashes, excluding the first two slashes at the beginning of the string.
	* The latter is due to the presence of the device path at the beginning of the UNC path.
	*/
	const DOUBLE_SLASH_RE = /(?!^)\/{2,}/g;
	function isStaticPattern(pattern, options = {}) {
		return !isDynamicPattern(pattern, options);
	}
	exports.isStaticPattern = isStaticPattern;
	function isDynamicPattern(pattern, options = {}) {
		/**
		* A special case with an empty string is necessary for matching patterns that start with a forward slash.
		* An empty string cannot be a dynamic pattern.
		* For example, the pattern `/lib/*` will be spread into parts: '', 'lib', '*'.
		*/
		if (pattern === "") return false;
		/**
		* When the `caseSensitiveMatch` option is disabled, all patterns must be marked as dynamic, because we cannot check
		* filepath directly (without read directory).
		*/
		if (options.caseSensitiveMatch === false || pattern.includes(ESCAPE_SYMBOL)) return true;
		if (COMMON_GLOB_SYMBOLS_RE.test(pattern) || REGEX_CHARACTER_CLASS_SYMBOLS_RE.test(pattern) || REGEX_GROUP_SYMBOLS_RE.test(pattern)) return true;
		if (options.extglob !== false && GLOB_EXTENSION_SYMBOLS_RE.test(pattern)) return true;
		if (options.braceExpansion !== false && hasBraceExpansion(pattern)) return true;
		return false;
	}
	exports.isDynamicPattern = isDynamicPattern;
	function hasBraceExpansion(pattern) {
		const openingBraceIndex = pattern.indexOf("{");
		if (openingBraceIndex === -1) return false;
		const closingBraceIndex = pattern.indexOf("}", openingBraceIndex + 1);
		if (closingBraceIndex === -1) return false;
		const braceContent = pattern.slice(openingBraceIndex, closingBraceIndex);
		return BRACE_EXPANSION_SEPARATORS_RE.test(braceContent);
	}
	function convertToPositivePattern(pattern) {
		return isNegativePattern(pattern) ? pattern.slice(1) : pattern;
	}
	exports.convertToPositivePattern = convertToPositivePattern;
	function convertToNegativePattern(pattern) {
		return "!" + pattern;
	}
	exports.convertToNegativePattern = convertToNegativePattern;
	function isNegativePattern(pattern) {
		return pattern.startsWith("!") && pattern[1] !== "(";
	}
	exports.isNegativePattern = isNegativePattern;
	function isPositivePattern(pattern) {
		return !isNegativePattern(pattern);
	}
	exports.isPositivePattern = isPositivePattern;
	function getNegativePatterns(patterns) {
		return patterns.filter(isNegativePattern);
	}
	exports.getNegativePatterns = getNegativePatterns;
	function getPositivePatterns(patterns) {
		return patterns.filter(isPositivePattern);
	}
	exports.getPositivePatterns = getPositivePatterns;
	/**
	* Returns patterns that can be applied inside the current directory.
	*
	* @example
	* // ['./*', '*', 'a/*']
	* getPatternsInsideCurrentDirectory(['./*', '*', 'a/*', '../*', './../*'])
	*/
	function getPatternsInsideCurrentDirectory(patterns) {
		return patterns.filter((pattern) => !isPatternRelatedToParentDirectory(pattern));
	}
	exports.getPatternsInsideCurrentDirectory = getPatternsInsideCurrentDirectory;
	/**
	* Returns patterns to be expanded relative to (outside) the current directory.
	*
	* @example
	* // ['../*', './../*']
	* getPatternsInsideCurrentDirectory(['./*', '*', 'a/*', '../*', './../*'])
	*/
	function getPatternsOutsideCurrentDirectory(patterns) {
		return patterns.filter(isPatternRelatedToParentDirectory);
	}
	exports.getPatternsOutsideCurrentDirectory = getPatternsOutsideCurrentDirectory;
	function isPatternRelatedToParentDirectory(pattern) {
		return pattern.startsWith("..") || pattern.startsWith("./..");
	}
	exports.isPatternRelatedToParentDirectory = isPatternRelatedToParentDirectory;
	function getBaseDirectory(pattern) {
		return globParent(pattern, { flipBackslashes: false });
	}
	exports.getBaseDirectory = getBaseDirectory;
	function hasGlobStar(pattern) {
		return pattern.includes(GLOBSTAR);
	}
	exports.hasGlobStar = hasGlobStar;
	function endsWithSlashGlobStar(pattern) {
		return pattern.endsWith("/**");
	}
	exports.endsWithSlashGlobStar = endsWithSlashGlobStar;
	function isAffectDepthOfReadingPattern(pattern) {
		const basename = path.basename(pattern);
		return endsWithSlashGlobStar(pattern) || isStaticPattern(basename);
	}
	exports.isAffectDepthOfReadingPattern = isAffectDepthOfReadingPattern;
	function expandPatternsWithBraceExpansion(patterns) {
		return patterns.reduce((collection, pattern) => {
			return collection.concat(expandBraceExpansion(pattern));
		}, []);
	}
	exports.expandPatternsWithBraceExpansion = expandPatternsWithBraceExpansion;
	function expandBraceExpansion(pattern) {
		const patterns = micromatch.braces(pattern, {
			expand: true,
			nodupes: true,
			keepEscaping: true
		});
		/**
		* Sort the patterns by length so that the same depth patterns are processed side by side.
		* `a/{b,}/{c,}/*` – `['a///*', 'a/b//*', 'a//c/*', 'a/b/c/*']`
		*/
		patterns.sort((a, b) => a.length - b.length);
		/**
		* Micromatch can return an empty string in the case of patterns like `{a,}`.
		*/
		return patterns.filter((pattern) => pattern !== "");
	}
	exports.expandBraceExpansion = expandBraceExpansion;
	function getPatternParts(pattern, options) {
		let { parts } = micromatch.scan(pattern, Object.assign(Object.assign({}, options), { parts: true }));
		/**
		* The scan method returns an empty array in some cases.
		* See micromatch/picomatch#58 for more details.
		*/
		if (parts.length === 0) parts = [pattern];
		/**
		* The scan method does not return an empty part for the pattern with a forward slash.
		* This is another part of micromatch/picomatch#58.
		*/
		if (parts[0].startsWith("/")) {
			parts[0] = parts[0].slice(1);
			parts.unshift("");
		}
		return parts;
	}
	exports.getPatternParts = getPatternParts;
	function makeRe(pattern, options) {
		return micromatch.makeRe(pattern, options);
	}
	exports.makeRe = makeRe;
	function convertPatternsToRe(patterns, options) {
		return patterns.map((pattern) => makeRe(pattern, options));
	}
	exports.convertPatternsToRe = convertPatternsToRe;
	function matchAny(entry, patternsRe) {
		return patternsRe.some((patternRe) => patternRe.test(entry));
	}
	exports.matchAny = matchAny;
	/**
	* This package only works with forward slashes as a path separator.
	* Because of this, we cannot use the standard `path.normalize` method, because on Windows platform it will use of backslashes.
	*/
	function removeDuplicateSlashes(pattern) {
		return pattern.replace(DOUBLE_SLASH_RE, "/");
	}
	exports.removeDuplicateSlashes = removeDuplicateSlashes;
	function partitionAbsoluteAndRelative(patterns) {
		const absolute = [];
		const relative = [];
		for (const pattern of patterns) if (isAbsolute(pattern)) absolute.push(pattern);
		else relative.push(pattern);
		return [absolute, relative];
	}
	exports.partitionAbsoluteAndRelative = partitionAbsoluteAndRelative;
	function isAbsolute(pattern) {
		return path.isAbsolute(pattern);
	}
	exports.isAbsolute = isAbsolute;
}));
// node_modules/.pnpm/merge2@1.4.1/node_modules/merge2/index.js
var require_merge2 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	const PassThrough = __require("stream").PassThrough;
	const slice = Array.prototype.slice;
	module.exports = merge2;
	function merge2() {
		const streamsQueue = [];
		const args = slice.call(arguments);
		let merging = false;
		let options = args[args.length - 1];
		if (options && !Array.isArray(options) && options.pipe == null) args.pop();
		else options = {};
		const doEnd = options.end !== false;
		const doPipeError = options.pipeError === true;
		if (options.objectMode == null) options.objectMode = true;
		if (options.highWaterMark == null) options.highWaterMark = 65536;
		const mergedStream = PassThrough(options);
		function addStream() {
			for (let i = 0, len = arguments.length; i < len; i++) streamsQueue.push(pauseStreams(arguments[i], options));
			mergeStream();
			return this;
		}
		function mergeStream() {
			if (merging) return;
			merging = true;
			let streams = streamsQueue.shift();
			if (!streams) {
				process.nextTick(endStream);
				return;
			}
			if (!Array.isArray(streams)) streams = [streams];
			let pipesCount = streams.length + 1;
			function next() {
				if (--pipesCount > 0) return;
				merging = false;
				mergeStream();
			}
			function pipe(stream) {
				function onend() {
					stream.removeListener("merge2UnpipeEnd", onend);
					stream.removeListener("end", onend);
					if (doPipeError) stream.removeListener("error", onerror);
					next();
				}
				function onerror(err) {
					mergedStream.emit("error", err);
				}
				if (stream._readableState.endEmitted) return next();
				stream.on("merge2UnpipeEnd", onend);
				stream.on("end", onend);
				if (doPipeError) stream.on("error", onerror);
				stream.pipe(mergedStream, { end: false });
				stream.resume();
			}
			for (let i = 0; i < streams.length; i++) pipe(streams[i]);
			next();
		}
		function endStream() {
			merging = false;
			mergedStream.emit("queueDrain");
			if (doEnd) mergedStream.end();
		}
		mergedStream.setMaxListeners(0);
		mergedStream.add = addStream;
		mergedStream.on("unpipe", function(stream) {
			stream.emit("merge2UnpipeEnd");
		});
		if (args.length) addStream.apply(null, args);
		return mergedStream;
	}
	function pauseStreams(streams, options) {
		if (!Array.isArray(streams)) {
			if (!streams._readableState && streams.pipe) streams = streams.pipe(PassThrough(options));
			if (!streams._readableState || !streams.pause || !streams.pipe) throw new Error("Only readable stream can be merged.");
			streams.pause();
		} else for (let i = 0, len = streams.length; i < len; i++) streams[i] = pauseStreams(streams[i], options);
		return streams;
	}
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/stream.js
var require_stream$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.merge = void 0;
	const merge2 = require_merge2();
	function merge(streams) {
		const mergedStream = merge2(streams);
		streams.forEach((stream) => {
			stream.once("error", (error) => mergedStream.emit("error", error));
		});
		mergedStream.once("close", () => propagateCloseEventToSources(streams));
		mergedStream.once("end", () => propagateCloseEventToSources(streams));
		return mergedStream;
	}
	exports.merge = merge;
	function propagateCloseEventToSources(streams) {
		streams.forEach((stream) => stream.emit("close"));
	}
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/string.js
var require_string = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isEmpty = exports.isString = void 0;
	function isString(input) {
		return typeof input === "string";
	}
	exports.isString = isString;
	function isEmpty(input) {
		return input === "";
	}
	exports.isEmpty = isEmpty;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/utils/index.js
var require_utils$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.string = exports.stream = exports.pattern = exports.path = exports.fs = exports.errno = exports.array = void 0;
	exports.array = require_array();
	exports.errno = require_errno();
	exports.fs = require_fs$3();
	exports.path = require_path();
	exports.pattern = require_pattern();
	exports.stream = require_stream$3();
	exports.string = require_string();
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/managers/tasks.js
var require_tasks = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.convertPatternGroupToTask = exports.convertPatternGroupsToTasks = exports.groupPatternsByBaseDirectory = exports.getNegativePatternsAsPositive = exports.getPositivePatterns = exports.convertPatternsToTasks = exports.generate = void 0;
	const utils = require_utils$1();
	function generate(input, settings) {
		const patterns = processPatterns(input, settings);
		const ignore = processPatterns(settings.ignore, settings);
		const positivePatterns = getPositivePatterns(patterns);
		const negativePatterns = getNegativePatternsAsPositive(patterns, ignore);
		const staticPatterns = positivePatterns.filter((pattern) => utils.pattern.isStaticPattern(pattern, settings));
		const dynamicPatterns = positivePatterns.filter((pattern) => utils.pattern.isDynamicPattern(pattern, settings));
		const staticTasks = convertPatternsToTasks(staticPatterns, negativePatterns, false);
		const dynamicTasks = convertPatternsToTasks(dynamicPatterns, negativePatterns, true);
		return staticTasks.concat(dynamicTasks);
	}
	exports.generate = generate;
	function processPatterns(input, settings) {
		let patterns = input;
		/**
		* The original pattern like `{,*,**,a/*}` can lead to problems checking the depth when matching entry
		* and some problems with the micromatch package (see fast-glob issues: #365, #394).
		*
		* To solve this problem, we expand all patterns containing brace expansion. This can lead to a slight slowdown
		* in matching in the case of a large set of patterns after expansion.
		*/
		if (settings.braceExpansion) patterns = utils.pattern.expandPatternsWithBraceExpansion(patterns);
		/**
		* If the `baseNameMatch` option is enabled, we must add globstar to patterns, so that they can be used
		* at any nesting level.
		*
		* We do this here, because otherwise we have to complicate the filtering logic. For example, we need to change
		* the pattern in the filter before creating a regular expression. There is no need to change the patterns
		* in the application. Only on the input.
		*/
		if (settings.baseNameMatch) patterns = patterns.map((pattern) => pattern.includes("/") ? pattern : `**/${pattern}`);
		/**
		* This method also removes duplicate slashes that may have been in the pattern or formed as a result of expansion.
		*/
		return patterns.map((pattern) => utils.pattern.removeDuplicateSlashes(pattern));
	}
	/**
	* Returns tasks grouped by basic pattern directories.
	*
	* Patterns that can be found inside (`./`) and outside (`../`) the current directory are handled separately.
	* This is necessary because directory traversal starts at the base directory and goes deeper.
	*/
	function convertPatternsToTasks(positive, negative, dynamic) {
		const tasks = [];
		const patternsOutsideCurrentDirectory = utils.pattern.getPatternsOutsideCurrentDirectory(positive);
		const patternsInsideCurrentDirectory = utils.pattern.getPatternsInsideCurrentDirectory(positive);
		const outsideCurrentDirectoryGroup = groupPatternsByBaseDirectory(patternsOutsideCurrentDirectory);
		const insideCurrentDirectoryGroup = groupPatternsByBaseDirectory(patternsInsideCurrentDirectory);
		tasks.push(...convertPatternGroupsToTasks(outsideCurrentDirectoryGroup, negative, dynamic));
		if ("." in insideCurrentDirectoryGroup) tasks.push(convertPatternGroupToTask(".", patternsInsideCurrentDirectory, negative, dynamic));
		else tasks.push(...convertPatternGroupsToTasks(insideCurrentDirectoryGroup, negative, dynamic));
		return tasks;
	}
	exports.convertPatternsToTasks = convertPatternsToTasks;
	function getPositivePatterns(patterns) {
		return utils.pattern.getPositivePatterns(patterns);
	}
	exports.getPositivePatterns = getPositivePatterns;
	function getNegativePatternsAsPositive(patterns, ignore) {
		return utils.pattern.getNegativePatterns(patterns).concat(ignore).map(utils.pattern.convertToPositivePattern);
	}
	exports.getNegativePatternsAsPositive = getNegativePatternsAsPositive;
	function groupPatternsByBaseDirectory(patterns) {
		return patterns.reduce((collection, pattern) => {
			const base = utils.pattern.getBaseDirectory(pattern);
			if (base in collection) collection[base].push(pattern);
			else collection[base] = [pattern];
			return collection;
		}, {});
	}
	exports.groupPatternsByBaseDirectory = groupPatternsByBaseDirectory;
	function convertPatternGroupsToTasks(positive, negative, dynamic) {
		return Object.keys(positive).map((base) => {
			return convertPatternGroupToTask(base, positive[base], negative, dynamic);
		});
	}
	exports.convertPatternGroupsToTasks = convertPatternGroupsToTasks;
	function convertPatternGroupToTask(base, positive, negative, dynamic) {
		return {
			dynamic,
			positive,
			negative,
			base,
			patterns: [].concat(positive, negative.map(utils.pattern.convertToNegativePattern))
		};
	}
	exports.convertPatternGroupToTask = convertPatternGroupToTask;
}));
// node_modules/.pnpm/@nodelib+fs.stat@2.0.5/node_modules/@nodelib/fs.stat/out/providers/async.js
var require_async$5 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.read = void 0;
	function read(path, settings, callback) {
		settings.fs.lstat(path, (lstatError, lstat) => {
			if (lstatError !== null) {
				callFailureCallback(callback, lstatError);
				return;
			}
			if (!lstat.isSymbolicLink() || !settings.followSymbolicLink) {
				callSuccessCallback(callback, lstat);
				return;
			}
			settings.fs.stat(path, (statError, stat) => {
				if (statError !== null) {
					if (settings.throwErrorOnBrokenSymbolicLink) {
						callFailureCallback(callback, statError);
						return;
					}
					callSuccessCallback(callback, lstat);
					return;
				}
				if (settings.markSymbolicLink) stat.isSymbolicLink = () => true;
				callSuccessCallback(callback, stat);
			});
		});
	}
	exports.read = read;
	function callFailureCallback(callback, error) {
		callback(error);
	}
	function callSuccessCallback(callback, result) {
		callback(null, result);
	}
}));
// node_modules/.pnpm/@nodelib+fs.stat@2.0.5/node_modules/@nodelib/fs.stat/out/providers/sync.js
var require_sync$5 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.read = void 0;
	function read(path, settings) {
		const lstat = settings.fs.lstatSync(path);
		if (!lstat.isSymbolicLink() || !settings.followSymbolicLink) return lstat;
		try {
			const stat = settings.fs.statSync(path);
			if (settings.markSymbolicLink) stat.isSymbolicLink = () => true;
			return stat;
		} catch (error) {
			if (!settings.throwErrorOnBrokenSymbolicLink) return lstat;
			throw error;
		}
	}
	exports.read = read;
}));
// node_modules/.pnpm/@nodelib+fs.stat@2.0.5/node_modules/@nodelib/fs.stat/out/adapters/fs.js
var require_fs$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.createFileSystemAdapter = exports.FILE_SYSTEM_ADAPTER = void 0;
	const fs = __require("fs");
	exports.FILE_SYSTEM_ADAPTER = {
		lstat: fs.lstat,
		stat: fs.stat,
		lstatSync: fs.lstatSync,
		statSync: fs.statSync
	};
	function createFileSystemAdapter(fsMethods) {
		if (fsMethods === void 0) return exports.FILE_SYSTEM_ADAPTER;
		return Object.assign(Object.assign({}, exports.FILE_SYSTEM_ADAPTER), fsMethods);
	}
	exports.createFileSystemAdapter = createFileSystemAdapter;
}));
// node_modules/.pnpm/@nodelib+fs.stat@2.0.5/node_modules/@nodelib/fs.stat/out/settings.js
var require_settings$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const fs = require_fs$2();
	var Settings = class {
		constructor(_options = {}) {
			this._options = _options;
			this.followSymbolicLink = this._getValue(this._options.followSymbolicLink, true);
			this.fs = fs.createFileSystemAdapter(this._options.fs);
			this.markSymbolicLink = this._getValue(this._options.markSymbolicLink, false);
			this.throwErrorOnBrokenSymbolicLink = this._getValue(this._options.throwErrorOnBrokenSymbolicLink, true);
		}
		_getValue(option, value) {
			return option !== null && option !== void 0 ? option : value;
		}
	};
	exports.default = Settings;
}));
// node_modules/.pnpm/@nodelib+fs.stat@2.0.5/node_modules/@nodelib/fs.stat/out/index.js
var require_out$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.statSync = exports.stat = exports.Settings = void 0;
	const async = require_async$5();
	const sync = require_sync$5();
	const settings_1 = require_settings$3();
	exports.Settings = settings_1.default;
	function stat(path, optionsOrSettingsOrCallback, callback) {
		if (typeof optionsOrSettingsOrCallback === "function") {
			async.read(path, getSettings(), optionsOrSettingsOrCallback);
			return;
		}
		async.read(path, getSettings(optionsOrSettingsOrCallback), callback);
	}
	exports.stat = stat;
	function statSync(path, optionsOrSettings) {
		const settings = getSettings(optionsOrSettings);
		return sync.read(path, settings);
	}
	exports.statSync = statSync;
	function getSettings(settingsOrOptions = {}) {
		if (settingsOrOptions instanceof settings_1.default) return settingsOrOptions;
		return new settings_1.default(settingsOrOptions);
	}
}));
// node_modules/.pnpm/queue-microtask@1.2.3/node_modules/queue-microtask/index.js
var require_queue_microtask = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/*! queue-microtask. MIT License. Feross Aboukhadijeh <https://feross.org/opensource> */
	let promise;
	module.exports = typeof queueMicrotask === "function" ? queueMicrotask.bind(typeof window !== "undefined" ? window : global) : (cb) => (promise || (promise = Promise.resolve())).then(cb).catch((err) => setTimeout(() => {
		throw err;
	}, 0));
}));
// node_modules/.pnpm/run-parallel@1.2.0/node_modules/run-parallel/index.js
var require_run_parallel = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/*! run-parallel. MIT License. Feross Aboukhadijeh <https://feross.org/opensource> */
	module.exports = runParallel;
	const queueMicrotask = require_queue_microtask();
	function runParallel(tasks, cb) {
		let results, pending, keys;
		let isSync = true;
		if (Array.isArray(tasks)) {
			results = [];
			pending = tasks.length;
		} else {
			keys = Object.keys(tasks);
			results = {};
			pending = keys.length;
		}
		function done(err) {
			function end() {
				if (cb) cb(err, results);
				cb = null;
			}
			if (isSync) queueMicrotask(end);
			else end();
		}
		function each(i, err, result) {
			results[i] = result;
			if (--pending === 0 || err) done(err);
		}
		if (!pending) done(null);
		else if (keys) keys.forEach(function(key) {
			tasks[key](function(err, result) {
				each(key, err, result);
			});
		});
		else tasks.forEach(function(task, i) {
			task(function(err, result) {
				each(i, err, result);
			});
		});
		isSync = false;
	}
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/constants.js
var require_constants = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.IS_SUPPORT_READDIR_WITH_FILE_TYPES = void 0;
	const NODE_PROCESS_VERSION_PARTS = process.versions.node.split(".");
	if (NODE_PROCESS_VERSION_PARTS[0] === void 0 || NODE_PROCESS_VERSION_PARTS[1] === void 0) throw new Error(`Unexpected behavior. The 'process.versions.node' variable has invalid value: ${process.versions.node}`);
	const MAJOR_VERSION = Number.parseInt(NODE_PROCESS_VERSION_PARTS[0], 10);
	const MINOR_VERSION = Number.parseInt(NODE_PROCESS_VERSION_PARTS[1], 10);
	const SUPPORTED_MAJOR_VERSION = 10;
	/**
	* IS `true` for Node.js 10.10 and greater.
	*/
	exports.IS_SUPPORT_READDIR_WITH_FILE_TYPES = MAJOR_VERSION > SUPPORTED_MAJOR_VERSION || MAJOR_VERSION === SUPPORTED_MAJOR_VERSION && MINOR_VERSION >= 10;
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/utils/fs.js
var require_fs$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.createDirentFromStats = void 0;
	var DirentFromStats = class {
		constructor(name, stats) {
			this.name = name;
			this.isBlockDevice = stats.isBlockDevice.bind(stats);
			this.isCharacterDevice = stats.isCharacterDevice.bind(stats);
			this.isDirectory = stats.isDirectory.bind(stats);
			this.isFIFO = stats.isFIFO.bind(stats);
			this.isFile = stats.isFile.bind(stats);
			this.isSocket = stats.isSocket.bind(stats);
			this.isSymbolicLink = stats.isSymbolicLink.bind(stats);
		}
	};
	function createDirentFromStats(name, stats) {
		return new DirentFromStats(name, stats);
	}
	exports.createDirentFromStats = createDirentFromStats;
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/utils/index.js
var require_utils = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.fs = void 0;
	exports.fs = require_fs$1();
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/providers/common.js
var require_common$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.joinPathSegments = void 0;
	function joinPathSegments(a, b, separator) {
		/**
		* The correct handling of cases when the first segment is a root (`/`, `C:/`) or UNC path (`//?/C:/`).
		*/
		if (a.endsWith(separator)) return a + b;
		return a + separator + b;
	}
	exports.joinPathSegments = joinPathSegments;
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/providers/async.js
var require_async$4 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.readdir = exports.readdirWithFileTypes = exports.read = void 0;
	const fsStat = require_out$3();
	const rpl = require_run_parallel();
	const constants_1 = require_constants();
	const utils = require_utils();
	const common = require_common$1();
	function read(directory, settings, callback) {
		if (!settings.stats && constants_1.IS_SUPPORT_READDIR_WITH_FILE_TYPES) {
			readdirWithFileTypes(directory, settings, callback);
			return;
		}
		readdir(directory, settings, callback);
	}
	exports.read = read;
	function readdirWithFileTypes(directory, settings, callback) {
		settings.fs.readdir(directory, { withFileTypes: true }, (readdirError, dirents) => {
			if (readdirError !== null) {
				callFailureCallback(callback, readdirError);
				return;
			}
			const entries = dirents.map((dirent) => ({
				dirent,
				name: dirent.name,
				path: common.joinPathSegments(directory, dirent.name, settings.pathSegmentSeparator)
			}));
			if (!settings.followSymbolicLinks) {
				callSuccessCallback(callback, entries);
				return;
			}
			const tasks = entries.map((entry) => makeRplTaskEntry(entry, settings));
			rpl(tasks, (rplError, rplEntries) => {
				if (rplError !== null) {
					callFailureCallback(callback, rplError);
					return;
				}
				callSuccessCallback(callback, rplEntries);
			});
		});
	}
	exports.readdirWithFileTypes = readdirWithFileTypes;
	function makeRplTaskEntry(entry, settings) {
		return (done) => {
			if (!entry.dirent.isSymbolicLink()) {
				done(null, entry);
				return;
			}
			settings.fs.stat(entry.path, (statError, stats) => {
				if (statError !== null) {
					if (settings.throwErrorOnBrokenSymbolicLink) {
						done(statError);
						return;
					}
					done(null, entry);
					return;
				}
				entry.dirent = utils.fs.createDirentFromStats(entry.name, stats);
				done(null, entry);
			});
		};
	}
	function readdir(directory, settings, callback) {
		settings.fs.readdir(directory, (readdirError, names) => {
			if (readdirError !== null) {
				callFailureCallback(callback, readdirError);
				return;
			}
			const tasks = names.map((name) => {
				const path = common.joinPathSegments(directory, name, settings.pathSegmentSeparator);
				return (done) => {
					fsStat.stat(path, settings.fsStatSettings, (error, stats) => {
						if (error !== null) {
							done(error);
							return;
						}
						const entry = {
							name,
							path,
							dirent: utils.fs.createDirentFromStats(name, stats)
						};
						if (settings.stats) entry.stats = stats;
						done(null, entry);
					});
				};
			});
			rpl(tasks, (rplError, entries) => {
				if (rplError !== null) {
					callFailureCallback(callback, rplError);
					return;
				}
				callSuccessCallback(callback, entries);
			});
		});
	}
	exports.readdir = readdir;
	function callFailureCallback(callback, error) {
		callback(error);
	}
	function callSuccessCallback(callback, result) {
		callback(null, result);
	}
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/providers/sync.js
var require_sync$4 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.readdir = exports.readdirWithFileTypes = exports.read = void 0;
	const fsStat = require_out$3();
	const constants_1 = require_constants();
	const utils = require_utils();
	const common = require_common$1();
	function read(directory, settings) {
		if (!settings.stats && constants_1.IS_SUPPORT_READDIR_WITH_FILE_TYPES) return readdirWithFileTypes(directory, settings);
		return readdir(directory, settings);
	}
	exports.read = read;
	function readdirWithFileTypes(directory, settings) {
		return settings.fs.readdirSync(directory, { withFileTypes: true }).map((dirent) => {
			const entry = {
				dirent,
				name: dirent.name,
				path: common.joinPathSegments(directory, dirent.name, settings.pathSegmentSeparator)
			};
			if (entry.dirent.isSymbolicLink() && settings.followSymbolicLinks) try {
				const stats = settings.fs.statSync(entry.path);
				entry.dirent = utils.fs.createDirentFromStats(entry.name, stats);
			} catch (error) {
				if (settings.throwErrorOnBrokenSymbolicLink) throw error;
			}
			return entry;
		});
	}
	exports.readdirWithFileTypes = readdirWithFileTypes;
	function readdir(directory, settings) {
		return settings.fs.readdirSync(directory).map((name) => {
			const entryPath = common.joinPathSegments(directory, name, settings.pathSegmentSeparator);
			const stats = fsStat.statSync(entryPath, settings.fsStatSettings);
			const entry = {
				name,
				path: entryPath,
				dirent: utils.fs.createDirentFromStats(name, stats)
			};
			if (settings.stats) entry.stats = stats;
			return entry;
		});
	}
	exports.readdir = readdir;
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/adapters/fs.js
var require_fs = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.createFileSystemAdapter = exports.FILE_SYSTEM_ADAPTER = void 0;
	const fs = __require("fs");
	exports.FILE_SYSTEM_ADAPTER = {
		lstat: fs.lstat,
		stat: fs.stat,
		lstatSync: fs.lstatSync,
		statSync: fs.statSync,
		readdir: fs.readdir,
		readdirSync: fs.readdirSync
	};
	function createFileSystemAdapter(fsMethods) {
		if (fsMethods === void 0) return exports.FILE_SYSTEM_ADAPTER;
		return Object.assign(Object.assign({}, exports.FILE_SYSTEM_ADAPTER), fsMethods);
	}
	exports.createFileSystemAdapter = createFileSystemAdapter;
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/settings.js
var require_settings$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const path = __require("path");
	const fsStat = require_out$3();
	const fs = require_fs();
	var Settings = class {
		constructor(_options = {}) {
			this._options = _options;
			this.followSymbolicLinks = this._getValue(this._options.followSymbolicLinks, false);
			this.fs = fs.createFileSystemAdapter(this._options.fs);
			this.pathSegmentSeparator = this._getValue(this._options.pathSegmentSeparator, path.sep);
			this.stats = this._getValue(this._options.stats, false);
			this.throwErrorOnBrokenSymbolicLink = this._getValue(this._options.throwErrorOnBrokenSymbolicLink, true);
			this.fsStatSettings = new fsStat.Settings({
				followSymbolicLink: this.followSymbolicLinks,
				fs: this.fs,
				throwErrorOnBrokenSymbolicLink: this.throwErrorOnBrokenSymbolicLink
			});
		}
		_getValue(option, value) {
			return option !== null && option !== void 0 ? option : value;
		}
	};
	exports.default = Settings;
}));
// node_modules/.pnpm/@nodelib+fs.scandir@2.1.5/node_modules/@nodelib/fs.scandir/out/index.js
var require_out$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Settings = exports.scandirSync = exports.scandir = void 0;
	const async = require_async$4();
	const sync = require_sync$4();
	const settings_1 = require_settings$2();
	exports.Settings = settings_1.default;
	function scandir(path, optionsOrSettingsOrCallback, callback) {
		if (typeof optionsOrSettingsOrCallback === "function") {
			async.read(path, getSettings(), optionsOrSettingsOrCallback);
			return;
		}
		async.read(path, getSettings(optionsOrSettingsOrCallback), callback);
	}
	exports.scandir = scandir;
	function scandirSync(path, optionsOrSettings) {
		const settings = getSettings(optionsOrSettings);
		return sync.read(path, settings);
	}
	exports.scandirSync = scandirSync;
	function getSettings(settingsOrOptions = {}) {
		if (settingsOrOptions instanceof settings_1.default) return settingsOrOptions;
		return new settings_1.default(settingsOrOptions);
	}
}));
// node_modules/.pnpm/reusify@1.1.0/node_modules/reusify/reusify.js
var require_reusify = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function reusify(Constructor) {
		var head = new Constructor();
		var tail = head;
		function get() {
			var current = head;
			if (current.next) head = current.next;
			else {
				head = new Constructor();
				tail = head;
			}
			current.next = null;
			return current;
		}
		function release(obj) {
			tail.next = obj;
			tail = obj;
		}
		return {
			get,
			release
		};
	}
	module.exports = reusify;
}));
// node_modules/.pnpm/fastq@1.20.5/node_modules/fastq/queue.js
var require_queue = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var reusify = require_reusify();
	/* istanbul ignore next */
	var defer = typeof process === "object" && typeof process.nextTick === "function" ? process.nextTick : queueMicrotask;
	function fastqueue(context, worker, _concurrency) {
		if (typeof context === "function") {
			_concurrency = worker;
			worker = context;
			context = null;
		}
		if (!(_concurrency >= 1)) throw new Error("fastqueue concurrency must be equal to or greater than 1");
		var cache = reusify(Task);
		var queueHead = null;
		var queueTail = null;
		var _length = 0;
		var _running = 0;
		var errorHandler = null;
		var self = {
			push,
			drain: noop,
			saturated: noop,
			pause,
			paused: false,
			get concurrency() {
				return _concurrency;
			},
			set concurrency(value) {
				if (!(value >= 1)) throw new Error("fastqueue concurrency must be equal to or greater than 1");
				_concurrency = value;
				if (self.paused) return;
				for (; !self.paused && queueHead && _running < _concurrency;) {
					_running++;
					release();
				}
			},
			running,
			resume,
			idle,
			length,
			getQueue,
			unshift,
			empty: noop,
			kill,
			killAndDrain,
			error,
			abort
		};
		return self;
		function running() {
			return _running;
		}
		function pause() {
			self.paused = true;
		}
		function length() {
			return _length;
		}
		function getQueue() {
			var current = queueHead;
			var tasks = [];
			while (current) {
				tasks.push(current.value);
				current = current.next;
			}
			return tasks;
		}
		function resume() {
			if (!self.paused) return;
			self.paused = false;
			if (queueHead === null) {
				_running++;
				release();
				return;
			}
			for (; !self.paused && queueHead && _running < _concurrency;) {
				_running++;
				release();
			}
		}
		function idle() {
			return _running === 0 && queueHead === null;
		}
		function push(value, done) {
			var current = cache.get();
			current.context = context;
			current.release = release;
			current.value = value;
			current.callback = done || noop;
			current.errorHandler = errorHandler;
			if (_running >= _concurrency || self.paused) {
				_length++;
				if (queueTail) {
					queueTail.next = current;
					queueTail = current;
				} else {
					queueHead = current;
					queueTail = current;
					self.saturated();
				}
			} else {
				_running++;
				worker.call(context, current.value, current.worked);
			}
		}
		function unshift(value, done) {
			var current = cache.get();
			current.context = context;
			current.release = release;
			current.value = value;
			current.callback = done || noop;
			current.errorHandler = errorHandler;
			if (_running >= _concurrency || self.paused) {
				_length++;
				if (queueHead) {
					current.next = queueHead;
					queueHead = current;
				} else {
					queueHead = current;
					queueTail = current;
					self.saturated();
				}
			} else {
				_running++;
				worker.call(context, current.value, current.worked);
			}
		}
		function release(holder) {
			if (holder) cache.release(holder);
			var next = queueHead;
			if (next && _running <= _concurrency) {
				if (!self.paused) {
					if (queueTail === queueHead) queueTail = null;
					queueHead = next.next;
					_length--;
					next.next = null;
					worker.call(context, next.value, next.worked);
					if (queueTail === null) self.empty();
				} else _running--;
			} else if (--_running === 0) self.drain();
		}
		function kill() {
			queueHead = null;
			queueTail = null;
			_length = 0;
			self.drain = noop;
		}
		function killAndDrain() {
			queueHead = null;
			queueTail = null;
			_length = 0;
			self.drain();
			self.drain = noop;
		}
		function abort() {
			var current = queueHead;
			queueHead = null;
			queueTail = null;
			_length = 0;
			while (current) {
				var next = current.next;
				var callback = current.callback;
				var errorHandler = current.errorHandler;
				var val = current.value;
				var context = current.context;
				current.value = null;
				current.callback = noop;
				current.errorHandler = null;
				current.next = null;
				if (errorHandler) errorHandler(/* @__PURE__ */ new Error("abort"), val);
				callback.call(context, /* @__PURE__ */ new Error("abort"));
				cache.release(current);
				current = next;
			}
			self.drain = noop;
		}
		function error(handler) {
			errorHandler = handler;
		}
	}
	function noop() {}
	function Task() {
		this.value = null;
		this.callback = noop;
		this.next = null;
		this.release = noop;
		this.context = null;
		this.errorHandler = null;
		var self = this;
		this.worked = function worked(err, result, failed) {
			var callback = self.callback;
			var errorHandler = self.errorHandler;
			var val = self.value;
			self.value = null;
			self.callback = noop;
			if (self.errorHandler) errorHandler(err, val);
			callback.call(self.context, err, result, failed);
			self.release(self);
		};
	}
	function queueAsPromised(context, worker, _concurrency) {
		if (typeof context === "function") {
			_concurrency = worker;
			worker = context;
			context = null;
		}
		function asyncWrapper(arg, cb) {
			worker.call(this, arg).then(function(res) {
				cb(null, res);
			}, function(err) {
				cb(err, void 0, true);
			});
		}
		var queue = fastqueue(context, asyncWrapper, _concurrency);
		var pushCb = queue.push;
		var unshiftCb = queue.unshift;
		queue.push = push;
		queue.unshift = unshift;
		queue.drained = drained;
		return queue;
		function push(value) {
			var p = new Promise(function(resolve, reject) {
				pushCb(value, function(err, result, failed) {
					if (err || failed) {
						reject(err);
						return;
					}
					resolve(result);
				});
			});
			p.catch(noop);
			return p;
		}
		function unshift(value) {
			var p = new Promise(function(resolve, reject) {
				unshiftCb(value, function(err, result, failed) {
					if (err || failed) {
						reject(err);
						return;
					}
					resolve(result);
				});
			});
			p.catch(noop);
			return p;
		}
		function drained() {
			return new Promise(function(resolve) {
				defer(function() {
					if (queue.idle()) resolve();
					else {
						var previousDrain = queue.drain;
						queue.drain = function() {
							if (typeof previousDrain === "function") previousDrain();
							resolve();
							queue.drain = previousDrain;
						};
					}
				});
			});
		}
	}
	module.exports = fastqueue;
	module.exports.promise = queueAsPromised;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/readers/common.js
var require_common = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.joinPathSegments = exports.replacePathSegmentSeparator = exports.isAppliedFilter = exports.isFatalError = void 0;
	function isFatalError(settings, error) {
		if (settings.errorFilter === null) return true;
		return !settings.errorFilter(error);
	}
	exports.isFatalError = isFatalError;
	function isAppliedFilter(filter, value) {
		return filter === null || filter(value);
	}
	exports.isAppliedFilter = isAppliedFilter;
	function replacePathSegmentSeparator(filepath, separator) {
		return filepath.split(/[/\\]/).join(separator);
	}
	exports.replacePathSegmentSeparator = replacePathSegmentSeparator;
	function joinPathSegments(a, b, separator) {
		if (a === "") return b;
		/**
		* The correct handling of cases when the first segment is a root (`/`, `C:/`) or UNC path (`//?/C:/`).
		*/
		if (a.endsWith(separator)) return a + b;
		return a + separator + b;
	}
	exports.joinPathSegments = joinPathSegments;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/readers/reader.js
var require_reader$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const common = require_common();
	var Reader = class {
		constructor(_root, _settings) {
			this._root = _root;
			this._settings = _settings;
			this._root = common.replacePathSegmentSeparator(_root, _settings.pathSegmentSeparator);
		}
	};
	exports.default = Reader;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/readers/async.js
var require_async$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const events_1 = __require("events");
	const fsScandir = require_out$2();
	const fastq = require_queue();
	const common = require_common();
	const reader_1 = require_reader$1();
	var AsyncReader = class extends reader_1.default {
		constructor(_root, _settings) {
			super(_root, _settings);
			this._settings = _settings;
			this._scandir = fsScandir.scandir;
			this._emitter = new events_1.EventEmitter();
			this._queue = fastq(this._worker.bind(this), this._settings.concurrency);
			this._isFatalError = false;
			this._isDestroyed = false;
			this._queue.drain = () => {
				if (!this._isFatalError) this._emitter.emit("end");
			};
		}
		read() {
			this._isFatalError = false;
			this._isDestroyed = false;
			setImmediate(() => {
				this._pushToQueue(this._root, this._settings.basePath);
			});
			return this._emitter;
		}
		get isDestroyed() {
			return this._isDestroyed;
		}
		destroy() {
			if (this._isDestroyed) throw new Error("The reader is already destroyed");
			this._isDestroyed = true;
			this._queue.killAndDrain();
		}
		onEntry(callback) {
			this._emitter.on("entry", callback);
		}
		onError(callback) {
			this._emitter.once("error", callback);
		}
		onEnd(callback) {
			this._emitter.once("end", callback);
		}
		_pushToQueue(directory, base) {
			const queueItem = {
				directory,
				base
			};
			this._queue.push(queueItem, (error) => {
				if (error !== null) this._handleError(error);
			});
		}
		_worker(item, done) {
			this._scandir(item.directory, this._settings.fsScandirSettings, (error, entries) => {
				if (error !== null) {
					done(error, void 0);
					return;
				}
				for (const entry of entries) this._handleEntry(entry, item.base);
				done(null, void 0);
			});
		}
		_handleError(error) {
			if (this._isDestroyed || !common.isFatalError(this._settings, error)) return;
			this._isFatalError = true;
			this._isDestroyed = true;
			this._emitter.emit("error", error);
		}
		_handleEntry(entry, base) {
			if (this._isDestroyed || this._isFatalError) return;
			const fullpath = entry.path;
			if (base !== void 0) entry.path = common.joinPathSegments(base, entry.name, this._settings.pathSegmentSeparator);
			if (common.isAppliedFilter(this._settings.entryFilter, entry)) this._emitEntry(entry);
			if (entry.dirent.isDirectory() && common.isAppliedFilter(this._settings.deepFilter, entry)) this._pushToQueue(fullpath, base === void 0 ? void 0 : entry.path);
		}
		_emitEntry(entry) {
			this._emitter.emit("entry", entry);
		}
	};
	exports.default = AsyncReader;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/providers/async.js
var require_async$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const async_1 = require_async$3();
	var AsyncProvider = class {
		constructor(_root, _settings) {
			this._root = _root;
			this._settings = _settings;
			this._reader = new async_1.default(this._root, this._settings);
			this._storage = [];
		}
		read(callback) {
			this._reader.onError((error) => {
				callFailureCallback(callback, error);
			});
			this._reader.onEntry((entry) => {
				this._storage.push(entry);
			});
			this._reader.onEnd(() => {
				callSuccessCallback(callback, this._storage);
			});
			this._reader.read();
		}
	};
	exports.default = AsyncProvider;
	function callFailureCallback(callback, error) {
		callback(error);
	}
	function callSuccessCallback(callback, entries) {
		callback(null, entries);
	}
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/providers/stream.js
var require_stream$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const stream_1 = __require("stream");
	const async_1 = require_async$3();
	var StreamProvider = class {
		constructor(_root, _settings) {
			this._root = _root;
			this._settings = _settings;
			this._reader = new async_1.default(this._root, this._settings);
			this._stream = new stream_1.Readable({
				objectMode: true,
				read: () => {},
				destroy: () => {
					if (!this._reader.isDestroyed) this._reader.destroy();
				}
			});
		}
		read() {
			this._reader.onError((error) => {
				this._stream.emit("error", error);
			});
			this._reader.onEntry((entry) => {
				this._stream.push(entry);
			});
			this._reader.onEnd(() => {
				this._stream.push(null);
			});
			this._reader.read();
			return this._stream;
		}
	};
	exports.default = StreamProvider;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/readers/sync.js
var require_sync$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const fsScandir = require_out$2();
	const common = require_common();
	const reader_1 = require_reader$1();
	var SyncReader = class extends reader_1.default {
		constructor() {
			super(...arguments);
			this._scandir = fsScandir.scandirSync;
			this._storage = [];
			this._queue = /* @__PURE__ */ new Set();
		}
		read() {
			this._pushToQueue(this._root, this._settings.basePath);
			this._handleQueue();
			return this._storage;
		}
		_pushToQueue(directory, base) {
			this._queue.add({
				directory,
				base
			});
		}
		_handleQueue() {
			for (const item of this._queue.values()) this._handleDirectory(item.directory, item.base);
		}
		_handleDirectory(directory, base) {
			try {
				const entries = this._scandir(directory, this._settings.fsScandirSettings);
				for (const entry of entries) this._handleEntry(entry, base);
			} catch (error) {
				this._handleError(error);
			}
		}
		_handleError(error) {
			if (!common.isFatalError(this._settings, error)) return;
			throw error;
		}
		_handleEntry(entry, base) {
			const fullpath = entry.path;
			if (base !== void 0) entry.path = common.joinPathSegments(base, entry.name, this._settings.pathSegmentSeparator);
			if (common.isAppliedFilter(this._settings.entryFilter, entry)) this._pushToStorage(entry);
			if (entry.dirent.isDirectory() && common.isAppliedFilter(this._settings.deepFilter, entry)) this._pushToQueue(fullpath, base === void 0 ? void 0 : entry.path);
		}
		_pushToStorage(entry) {
			this._storage.push(entry);
		}
	};
	exports.default = SyncReader;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/providers/sync.js
var require_sync$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const sync_1 = require_sync$3();
	var SyncProvider = class {
		constructor(_root, _settings) {
			this._root = _root;
			this._settings = _settings;
			this._reader = new sync_1.default(this._root, this._settings);
		}
		read() {
			return this._reader.read();
		}
	};
	exports.default = SyncProvider;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/settings.js
var require_settings$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const path = __require("path");
	const fsScandir = require_out$2();
	var Settings = class {
		constructor(_options = {}) {
			this._options = _options;
			this.basePath = this._getValue(this._options.basePath, void 0);
			this.concurrency = this._getValue(this._options.concurrency, Number.POSITIVE_INFINITY);
			this.deepFilter = this._getValue(this._options.deepFilter, null);
			this.entryFilter = this._getValue(this._options.entryFilter, null);
			this.errorFilter = this._getValue(this._options.errorFilter, null);
			this.pathSegmentSeparator = this._getValue(this._options.pathSegmentSeparator, path.sep);
			this.fsScandirSettings = new fsScandir.Settings({
				followSymbolicLinks: this._options.followSymbolicLinks,
				fs: this._options.fs,
				pathSegmentSeparator: this._options.pathSegmentSeparator,
				stats: this._options.stats,
				throwErrorOnBrokenSymbolicLink: this._options.throwErrorOnBrokenSymbolicLink
			});
		}
		_getValue(option, value) {
			return option !== null && option !== void 0 ? option : value;
		}
	};
	exports.default = Settings;
}));
// node_modules/.pnpm/@nodelib+fs.walk@1.2.8/node_modules/@nodelib/fs.walk/out/index.js
var require_out$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Settings = exports.walkStream = exports.walkSync = exports.walk = void 0;
	const async_1 = require_async$2();
	const stream_1 = require_stream$2();
	const sync_1 = require_sync$2();
	const settings_1 = require_settings$1();
	exports.Settings = settings_1.default;
	function walk(directory, optionsOrSettingsOrCallback, callback) {
		if (typeof optionsOrSettingsOrCallback === "function") {
			new async_1.default(directory, getSettings()).read(optionsOrSettingsOrCallback);
			return;
		}
		new async_1.default(directory, getSettings(optionsOrSettingsOrCallback)).read(callback);
	}
	exports.walk = walk;
	function walkSync(directory, optionsOrSettings) {
		const settings = getSettings(optionsOrSettings);
		return new sync_1.default(directory, settings).read();
	}
	exports.walkSync = walkSync;
	function walkStream(directory, optionsOrSettings) {
		const settings = getSettings(optionsOrSettings);
		return new stream_1.default(directory, settings).read();
	}
	exports.walkStream = walkStream;
	function getSettings(settingsOrOptions = {}) {
		if (settingsOrOptions instanceof settings_1.default) return settingsOrOptions;
		return new settings_1.default(settingsOrOptions);
	}
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/readers/reader.js
var require_reader = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const path = __require("path");
	const fsStat = require_out$3();
	const utils = require_utils$1();
	var Reader = class {
		constructor(_settings) {
			this._settings = _settings;
			this._fsStatSettings = new fsStat.Settings({
				followSymbolicLink: this._settings.followSymbolicLinks,
				fs: this._settings.fs,
				throwErrorOnBrokenSymbolicLink: this._settings.followSymbolicLinks
			});
		}
		_getFullEntryPath(filepath) {
			return path.resolve(this._settings.cwd, filepath);
		}
		_makeEntry(stats, pattern) {
			const entry = {
				name: pattern,
				path: pattern,
				dirent: utils.fs.createDirentFromStats(pattern, stats)
			};
			if (this._settings.stats) entry.stats = stats;
			return entry;
		}
		_isFatalError(error) {
			return !utils.errno.isEnoentCodeError(error) && !this._settings.suppressErrors;
		}
	};
	exports.default = Reader;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/readers/stream.js
var require_stream$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const stream_1 = __require("stream");
	const fsStat = require_out$3();
	const fsWalk = require_out$1();
	const reader_1 = require_reader();
	var ReaderStream = class extends reader_1.default {
		constructor() {
			super(...arguments);
			this._walkStream = fsWalk.walkStream;
			this._stat = fsStat.stat;
		}
		dynamic(root, options) {
			return this._walkStream(root, options);
		}
		static(patterns, options) {
			const filepaths = patterns.map(this._getFullEntryPath, this);
			const stream = new stream_1.PassThrough({ objectMode: true });
			stream._write = (index, _enc, done) => {
				return this._getEntry(filepaths[index], patterns[index], options).then((entry) => {
					if (entry !== null && options.entryFilter(entry)) stream.push(entry);
					if (index === filepaths.length - 1) stream.end();
					done();
				}).catch(done);
			};
			for (let i = 0; i < filepaths.length; i++) stream.write(i);
			return stream;
		}
		_getEntry(filepath, pattern, options) {
			return this._getStat(filepath).then((stats) => this._makeEntry(stats, pattern)).catch((error) => {
				if (options.errorFilter(error)) return null;
				throw error;
			});
		}
		_getStat(filepath) {
			return new Promise((resolve, reject) => {
				this._stat(filepath, this._fsStatSettings, (error, stats) => {
					return error === null ? resolve(stats) : reject(error);
				});
			});
		}
	};
	exports.default = ReaderStream;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/readers/async.js
var require_async$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const fsWalk = require_out$1();
	const reader_1 = require_reader();
	const stream_1 = require_stream$1();
	var ReaderAsync = class extends reader_1.default {
		constructor() {
			super(...arguments);
			this._walkAsync = fsWalk.walk;
			this._readerStream = new stream_1.default(this._settings);
		}
		dynamic(root, options) {
			return new Promise((resolve, reject) => {
				this._walkAsync(root, options, (error, entries) => {
					if (error === null) resolve(entries);
					else reject(error);
				});
			});
		}
		async static(patterns, options) {
			const entries = [];
			const stream = this._readerStream.static(patterns, options);
			return new Promise((resolve, reject) => {
				stream.once("error", reject);
				stream.on("data", (entry) => entries.push(entry));
				stream.once("end", () => resolve(entries));
			});
		}
	};
	exports.default = ReaderAsync;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/matchers/matcher.js
var require_matcher = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const utils = require_utils$1();
	var Matcher = class {
		constructor(_patterns, _settings, _micromatchOptions) {
			this._patterns = _patterns;
			this._settings = _settings;
			this._micromatchOptions = _micromatchOptions;
			this._storage = [];
			this._fillStorage();
		}
		_fillStorage() {
			for (const pattern of this._patterns) {
				const segments = this._getPatternSegments(pattern);
				const sections = this._splitSegmentsIntoSections(segments);
				this._storage.push({
					complete: sections.length <= 1,
					pattern,
					segments,
					sections
				});
			}
		}
		_getPatternSegments(pattern) {
			return utils.pattern.getPatternParts(pattern, this._micromatchOptions).map((part) => {
				if (!utils.pattern.isDynamicPattern(part, this._settings)) return {
					dynamic: false,
					pattern: part
				};
				return {
					dynamic: true,
					pattern: part,
					patternRe: utils.pattern.makeRe(part, this._micromatchOptions)
				};
			});
		}
		_splitSegmentsIntoSections(segments) {
			return utils.array.splitWhen(segments, (segment) => segment.dynamic && utils.pattern.hasGlobStar(segment.pattern));
		}
	};
	exports.default = Matcher;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/matchers/partial.js
var require_partial = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const matcher_1 = require_matcher();
	var PartialMatcher = class extends matcher_1.default {
		match(filepath) {
			const parts = filepath.split("/");
			const levels = parts.length;
			const patterns = this._storage.filter((info) => !info.complete || info.segments.length > levels);
			for (const pattern of patterns) {
				const section = pattern.sections[0];
				/**
				* In this case, the pattern has a globstar and we must read all directories unconditionally,
				* but only if the level has reached the end of the first group.
				*
				* fixtures/{a,b}/**
				*  ^ true/false  ^ always true
				*/
				if (!pattern.complete && levels > section.length) return true;
				if (parts.every((part, index) => {
					const segment = pattern.segments[index];
					if (segment.dynamic && segment.patternRe.test(part)) return true;
					if (!segment.dynamic && segment.pattern === part) return true;
					return false;
				})) return true;
			}
			return false;
		}
	};
	exports.default = PartialMatcher;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/filters/deep.js
var require_deep = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const utils = require_utils$1();
	const partial_1 = require_partial();
	var DeepFilter = class {
		constructor(_settings, _micromatchOptions) {
			this._settings = _settings;
			this._micromatchOptions = _micromatchOptions;
		}
		getFilter(basePath, positive, negative) {
			const matcher = this._getMatcher(positive);
			const negativeRe = this._getNegativePatternsRe(negative);
			return (entry) => this._filter(basePath, entry, matcher, negativeRe);
		}
		_getMatcher(patterns) {
			return new partial_1.default(patterns, this._settings, this._micromatchOptions);
		}
		_getNegativePatternsRe(patterns) {
			const affectDepthOfReadingPatterns = patterns.filter(utils.pattern.isAffectDepthOfReadingPattern);
			return utils.pattern.convertPatternsToRe(affectDepthOfReadingPatterns, this._micromatchOptions);
		}
		_filter(basePath, entry, matcher, negativeRe) {
			if (this._isSkippedByDeep(basePath, entry.path)) return false;
			if (this._isSkippedSymbolicLink(entry)) return false;
			const filepath = utils.path.removeLeadingDotSegment(entry.path);
			if (this._isSkippedByPositivePatterns(filepath, matcher)) return false;
			return this._isSkippedByNegativePatterns(filepath, negativeRe);
		}
		_isSkippedByDeep(basePath, entryPath) {
			/**
			* Avoid unnecessary depth calculations when it doesn't matter.
			*/
			if (this._settings.deep === 1e400) return false;
			return this._getEntryLevel(basePath, entryPath) >= this._settings.deep;
		}
		_getEntryLevel(basePath, entryPath) {
			const entryPathDepth = entryPath.split("/").length;
			if (basePath === "") return entryPathDepth;
			return entryPathDepth - basePath.split("/").length;
		}
		_isSkippedSymbolicLink(entry) {
			return !this._settings.followSymbolicLinks && entry.dirent.isSymbolicLink();
		}
		_isSkippedByPositivePatterns(entryPath, matcher) {
			return !this._settings.baseNameMatch && !matcher.match(entryPath);
		}
		_isSkippedByNegativePatterns(entryPath, patternsRe) {
			return !utils.pattern.matchAny(entryPath, patternsRe);
		}
	};
	exports.default = DeepFilter;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/filters/entry.js
var require_entry$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const utils = require_utils$1();
	var EntryFilter = class {
		constructor(_settings, _micromatchOptions) {
			this._settings = _settings;
			this._micromatchOptions = _micromatchOptions;
			this.index = /* @__PURE__ */ new Map();
		}
		getFilter(positive, negative) {
			const [absoluteNegative, relativeNegative] = utils.pattern.partitionAbsoluteAndRelative(negative);
			const patterns = {
				positive: { all: utils.pattern.convertPatternsToRe(positive, this._micromatchOptions) },
				negative: {
					absolute: utils.pattern.convertPatternsToRe(absoluteNegative, Object.assign(Object.assign({}, this._micromatchOptions), { dot: true })),
					relative: utils.pattern.convertPatternsToRe(relativeNegative, Object.assign(Object.assign({}, this._micromatchOptions), { dot: true }))
				}
			};
			return (entry) => this._filter(entry, patterns);
		}
		_filter(entry, patterns) {
			const filepath = utils.path.removeLeadingDotSegment(entry.path);
			if (this._settings.unique && this._isDuplicateEntry(filepath)) return false;
			if (this._onlyFileFilter(entry) || this._onlyDirectoryFilter(entry)) return false;
			const isMatched = this._isMatchToPatternsSet(filepath, patterns, entry.dirent.isDirectory());
			if (this._settings.unique && isMatched) this._createIndexRecord(filepath);
			return isMatched;
		}
		_isDuplicateEntry(filepath) {
			return this.index.has(filepath);
		}
		_createIndexRecord(filepath) {
			this.index.set(filepath, void 0);
		}
		_onlyFileFilter(entry) {
			return this._settings.onlyFiles && !entry.dirent.isFile();
		}
		_onlyDirectoryFilter(entry) {
			return this._settings.onlyDirectories && !entry.dirent.isDirectory();
		}
		_isMatchToPatternsSet(filepath, patterns, isDirectory) {
			if (!this._isMatchToPatterns(filepath, patterns.positive.all, isDirectory)) return false;
			if (this._isMatchToPatterns(filepath, patterns.negative.relative, isDirectory)) return false;
			if (this._isMatchToAbsoluteNegative(filepath, patterns.negative.absolute, isDirectory)) return false;
			return true;
		}
		_isMatchToAbsoluteNegative(filepath, patternsRe, isDirectory) {
			if (patternsRe.length === 0) return false;
			const fullpath = utils.path.makeAbsolute(this._settings.cwd, filepath);
			return this._isMatchToPatterns(fullpath, patternsRe, isDirectory);
		}
		_isMatchToPatterns(filepath, patternsRe, isDirectory) {
			if (patternsRe.length === 0) return false;
			const isMatched = utils.pattern.matchAny(filepath, patternsRe);
			if (!isMatched && isDirectory) return utils.pattern.matchAny(filepath + "/", patternsRe);
			return isMatched;
		}
	};
	exports.default = EntryFilter;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/filters/error.js
var require_error = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const utils = require_utils$1();
	var ErrorFilter = class {
		constructor(_settings) {
			this._settings = _settings;
		}
		getFilter() {
			return (error) => this._isNonFatalError(error);
		}
		_isNonFatalError(error) {
			return utils.errno.isEnoentCodeError(error) || this._settings.suppressErrors;
		}
	};
	exports.default = ErrorFilter;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/transformers/entry.js
var require_entry = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const utils = require_utils$1();
	var EntryTransformer = class {
		constructor(_settings) {
			this._settings = _settings;
		}
		getTransformer() {
			return (entry) => this._transform(entry);
		}
		_transform(entry) {
			let filepath = entry.path;
			if (this._settings.absolute) {
				filepath = utils.path.makeAbsolute(this._settings.cwd, filepath);
				filepath = utils.path.unixify(filepath);
			}
			if (this._settings.markDirectories && entry.dirent.isDirectory()) filepath += "/";
			if (!this._settings.objectMode) return filepath;
			return Object.assign(Object.assign({}, entry), { path: filepath });
		}
	};
	exports.default = EntryTransformer;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/provider.js
var require_provider = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const path = __require("path");
	const deep_1 = require_deep();
	const entry_1 = require_entry$1();
	const error_1 = require_error();
	const entry_2 = require_entry();
	var Provider = class {
		constructor(_settings) {
			this._settings = _settings;
			this.errorFilter = new error_1.default(this._settings);
			this.entryFilter = new entry_1.default(this._settings, this._getMicromatchOptions());
			this.deepFilter = new deep_1.default(this._settings, this._getMicromatchOptions());
			this.entryTransformer = new entry_2.default(this._settings);
		}
		_getRootDirectory(task) {
			return path.resolve(this._settings.cwd, task.base);
		}
		_getReaderOptions(task) {
			const basePath = task.base === "." ? "" : task.base;
			return {
				basePath,
				pathSegmentSeparator: "/",
				concurrency: this._settings.concurrency,
				deepFilter: this.deepFilter.getFilter(basePath, task.positive, task.negative),
				entryFilter: this.entryFilter.getFilter(task.positive, task.negative),
				errorFilter: this.errorFilter.getFilter(),
				followSymbolicLinks: this._settings.followSymbolicLinks,
				fs: this._settings.fs,
				stats: this._settings.stats,
				throwErrorOnBrokenSymbolicLink: this._settings.throwErrorOnBrokenSymbolicLink,
				transform: this.entryTransformer.getTransformer()
			};
		}
		_getMicromatchOptions() {
			return {
				dot: this._settings.dot,
				matchBase: this._settings.baseNameMatch,
				nobrace: !this._settings.braceExpansion,
				nocase: !this._settings.caseSensitiveMatch,
				noext: !this._settings.extglob,
				noglobstar: !this._settings.globstar,
				posix: true,
				strictSlashes: false
			};
		}
	};
	exports.default = Provider;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/async.js
var require_async = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const async_1 = require_async$1();
	const provider_1 = require_provider();
	var ProviderAsync = class extends provider_1.default {
		constructor() {
			super(...arguments);
			this._reader = new async_1.default(this._settings);
		}
		async read(task) {
			const root = this._getRootDirectory(task);
			const options = this._getReaderOptions(task);
			return (await this.api(root, task, options)).map((entry) => options.transform(entry));
		}
		api(root, task, options) {
			if (task.dynamic) return this._reader.dynamic(root, options);
			return this._reader.static(task.patterns, options);
		}
	};
	exports.default = ProviderAsync;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/stream.js
var require_stream = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const stream_1 = __require("stream");
	const stream_2 = require_stream$1();
	const provider_1 = require_provider();
	var ProviderStream = class extends provider_1.default {
		constructor() {
			super(...arguments);
			this._reader = new stream_2.default(this._settings);
		}
		read(task) {
			const root = this._getRootDirectory(task);
			const options = this._getReaderOptions(task);
			const source = this.api(root, task, options);
			const destination = new stream_1.Readable({
				objectMode: true,
				read: () => {}
			});
			source.once("error", (error) => destination.emit("error", error)).on("data", (entry) => destination.emit("data", options.transform(entry))).once("end", () => destination.emit("end"));
			destination.once("close", () => source.destroy());
			return destination;
		}
		api(root, task, options) {
			if (task.dynamic) return this._reader.dynamic(root, options);
			return this._reader.static(task.patterns, options);
		}
	};
	exports.default = ProviderStream;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/readers/sync.js
var require_sync$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const fsStat = require_out$3();
	const fsWalk = require_out$1();
	const reader_1 = require_reader();
	var ReaderSync = class extends reader_1.default {
		constructor() {
			super(...arguments);
			this._walkSync = fsWalk.walkSync;
			this._statSync = fsStat.statSync;
		}
		dynamic(root, options) {
			return this._walkSync(root, options);
		}
		static(patterns, options) {
			const entries = [];
			for (const pattern of patterns) {
				const filepath = this._getFullEntryPath(pattern);
				const entry = this._getEntry(filepath, pattern, options);
				if (entry === null || !options.entryFilter(entry)) continue;
				entries.push(entry);
			}
			return entries;
		}
		_getEntry(filepath, pattern, options) {
			try {
				const stats = this._getStat(filepath);
				return this._makeEntry(stats, pattern);
			} catch (error) {
				if (options.errorFilter(error)) return null;
				throw error;
			}
		}
		_getStat(filepath) {
			return this._statSync(filepath, this._fsStatSettings);
		}
	};
	exports.default = ReaderSync;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/providers/sync.js
var require_sync = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	const sync_1 = require_sync$1();
	const provider_1 = require_provider();
	var ProviderSync = class extends provider_1.default {
		constructor() {
			super(...arguments);
			this._reader = new sync_1.default(this._settings);
		}
		read(task) {
			const root = this._getRootDirectory(task);
			const options = this._getReaderOptions(task);
			return this.api(root, task, options).map(options.transform);
		}
		api(root, task, options) {
			if (task.dynamic) return this._reader.dynamic(root, options);
			return this._reader.static(task.patterns, options);
		}
	};
	exports.default = ProviderSync;
}));
// node_modules/.pnpm/fast-glob@3.3.3/node_modules/fast-glob/out/settings.js
var require_settings = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.DEFAULT_FILE_SYSTEM_ADAPTER = void 0;
	const fs = __require("fs");
	const os = __require("os");
	/**
	* The `os.cpus` method can return zero. We expect the number of cores to be greater than zero.
	* https://github.com/nodejs/node/blob/7faeddf23a98c53896f8b574a6e66589e8fb1eb8/lib/os.js#L106-L107
	*/
	const CPU_COUNT = Math.max(os.cpus().length, 1);
	exports.DEFAULT_FILE_SYSTEM_ADAPTER = {
		lstat: fs.lstat,
		lstatSync: fs.lstatSync,
		stat: fs.stat,
		statSync: fs.statSync,
		readdir: fs.readdir,
		readdirSync: fs.readdirSync
	};
	var Settings = class {
		constructor(_options = {}) {
			this._options = _options;
			this.absolute = this._getValue(this._options.absolute, false);
			this.baseNameMatch = this._getValue(this._options.baseNameMatch, false);
			this.braceExpansion = this._getValue(this._options.braceExpansion, true);
			this.caseSensitiveMatch = this._getValue(this._options.caseSensitiveMatch, true);
			this.concurrency = this._getValue(this._options.concurrency, CPU_COUNT);
			this.cwd = this._getValue(this._options.cwd, process.cwd());
			this.deep = this._getValue(this._options.deep, 1e400);
			this.dot = this._getValue(this._options.dot, false);
			this.extglob = this._getValue(this._options.extglob, true);
			this.followSymbolicLinks = this._getValue(this._options.followSymbolicLinks, true);
			this.fs = this._getFileSystemMethods(this._options.fs);
			this.globstar = this._getValue(this._options.globstar, true);
			this.ignore = this._getValue(this._options.ignore, []);
			this.markDirectories = this._getValue(this._options.markDirectories, false);
			this.objectMode = this._getValue(this._options.objectMode, false);
			this.onlyDirectories = this._getValue(this._options.onlyDirectories, false);
			this.onlyFiles = this._getValue(this._options.onlyFiles, true);
			this.stats = this._getValue(this._options.stats, false);
			this.suppressErrors = this._getValue(this._options.suppressErrors, false);
			this.throwErrorOnBrokenSymbolicLink = this._getValue(this._options.throwErrorOnBrokenSymbolicLink, false);
			this.unique = this._getValue(this._options.unique, true);
			if (this.onlyDirectories) this.onlyFiles = false;
			if (this.stats) this.objectMode = true;
			this.ignore = [].concat(this.ignore);
		}
		_getValue(option, value) {
			return option === void 0 ? value : option;
		}
		_getFileSystemMethods(methods = {}) {
			return Object.assign(Object.assign({}, exports.DEFAULT_FILE_SYSTEM_ADAPTER), methods);
		}
	};
	exports.default = Settings;
}));
// src/helper/copy/copy.ts
var import_out = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	const taskManager = require_tasks();
	const async_1 = require_async();
	const stream_1 = require_stream();
	const sync_1 = require_sync();
	const settings_1 = require_settings();
	const utils = require_utils$1();
	async function FastGlob(source, options) {
		assertPatternsInput(source);
		const works = getWorks(source, async_1.default, options);
		const result = await Promise.all(works);
		return utils.array.flatten(result);
	}
	(function(FastGlob) {
		FastGlob.glob = FastGlob;
		FastGlob.globSync = sync;
		FastGlob.globStream = stream;
		FastGlob.async = FastGlob;
		function sync(source, options) {
			assertPatternsInput(source);
			const works = getWorks(source, sync_1.default, options);
			return utils.array.flatten(works);
		}
		FastGlob.sync = sync;
		function stream(source, options) {
			assertPatternsInput(source);
			const works = getWorks(source, stream_1.default, options);
			/**
			* The stream returned by the provider cannot work with an asynchronous iterator.
			* To support asynchronous iterators, regardless of the number of tasks, we always multiplex streams.
			* This affects performance (+25%). I don't see best solution right now.
			*/
			return utils.stream.merge(works);
		}
		FastGlob.stream = stream;
		function generateTasks(source, options) {
			assertPatternsInput(source);
			const patterns = [].concat(source);
			const settings = new settings_1.default(options);
			return taskManager.generate(patterns, settings);
		}
		FastGlob.generateTasks = generateTasks;
		function isDynamicPattern(source, options) {
			assertPatternsInput(source);
			const settings = new settings_1.default(options);
			return utils.pattern.isDynamicPattern(source, settings);
		}
		FastGlob.isDynamicPattern = isDynamicPattern;
		function escapePath(source) {
			assertPatternsInput(source);
			return utils.path.escape(source);
		}
		FastGlob.escapePath = escapePath;
		function convertPathToPattern(source) {
			assertPatternsInput(source);
			return utils.path.convertPathToPattern(source);
		}
		FastGlob.convertPathToPattern = convertPathToPattern;
		(function(posix) {
			function escapePath(source) {
				assertPatternsInput(source);
				return utils.path.escapePosixPath(source);
			}
			posix.escapePath = escapePath;
			function convertPathToPattern(source) {
				assertPatternsInput(source);
				return utils.path.convertPosixPathToPattern(source);
			}
			posix.convertPathToPattern = convertPathToPattern;
		})(FastGlob.posix || (FastGlob.posix = {}));
		(function(win32) {
			function escapePath(source) {
				assertPatternsInput(source);
				return utils.path.escapeWindowsPath(source);
			}
			win32.escapePath = escapePath;
			function convertPathToPattern(source) {
				assertPatternsInput(source);
				return utils.path.convertWindowsPathToPattern(source);
			}
			win32.convertPathToPattern = convertPathToPattern;
		})(FastGlob.win32 || (FastGlob.win32 = {}));
	})(FastGlob || (FastGlob = {}));
	function getWorks(source, _Provider, options) {
		const patterns = [].concat(source);
		const settings = new settings_1.default(options);
		const tasks = taskManager.generate(patterns, settings);
		const provider = new _Provider(settings);
		return tasks.map(provider.read, provider);
	}
	function assertPatternsInput(input) {
		if (![].concat(input).every((item) => utils.string.isString(item) && !utils.string.isEmpty(item))) throw new TypeError("Patterns must be a string (non empty) or an array of strings");
	}
	module.exports = FastGlob;
})))(), 1);
const identity = (x) => x;
const glob = import_out.default.async;
async function copy(src, dest, { cwd, rename = identity, parents = true }) {
	const sources = typeof src === "string" ? [src] : src;
	if (sources.length === 0 || dest === "") return createErr(/* @__PURE__ */ new Error("src or dest is empty"));
	const sourceFiles = await checkPromiseReturn({
		fn: () => glob(sources, {
			cwd,
			dot: true,
			absolute: false,
			stats: false,
			onlyFiles: true
		}),
		err: () => createErr(/* @__PURE__ */ new Error("Failed to glob source files"))
	});
	if (isErr(sourceFiles)) return sourceFiles;
	const destRelativeToCwd = cwd ? resolve(cwd, dest) : dest;
	for (const p of sourceFiles.value) {
		const dirName = dirname(p);
		const baseName = rename(basename(p));
		const from = cwd ? resolve(cwd, p) : p;
		const to = parents ? join(destRelativeToCwd, dirName, baseName) : join(destRelativeToCwd, baseName);
		await mkdir(dirname(to), { recursive: true });
		await copyFile(from, to);
	}
	return createOk(() => {});
}
// src/shared/error/error.ts
function createPromptError(message, error) {
	if (error instanceof Error) return /* @__PURE__ */ new Error(`${message}: ${error.message}`);
	return /* @__PURE__ */ new Error(`${message}: ${String(error)}`);
}
// node_modules/.pnpm/fast-string-truncated-width@3.0.3/node_modules/fast-string-truncated-width/dist/utils.js
const getCodePointsLength = (() => {
	const SURROGATE_PAIR_RE = /[\uD800-\uDBFF][\uDC00-\uDFFF]/g;
	return (input) => {
		let surrogatePairsNr = 0;
		SURROGATE_PAIR_RE.lastIndex = 0;
		while (SURROGATE_PAIR_RE.test(input)) surrogatePairsNr += 1;
		return input.length - surrogatePairsNr;
	};
})();
const isFullWidth = (x) => {
	return x === 12288 || x >= 65281 && x <= 65376 || x >= 65504 && x <= 65510;
};
const isWideNotCJKTNotEmoji = (x) => {
	return x === 8987 || x === 9001 || x >= 12272 && x <= 12287 || x >= 12289 && x <= 12350 || x >= 12441 && x <= 12543 || x >= 12549 && x <= 12591 || x >= 12593 && x <= 12686 || x >= 12688 && x <= 12771 || x >= 12783 && x <= 12830 || x >= 12832 && x <= 12871 || x >= 12880 && x <= 19903 || x >= 65040 && x <= 65049 || x >= 65072 && x <= 65106 || x >= 65108 && x <= 65126 || x >= 65128 && x <= 65131 || x >= 127488 && x <= 127490 || x >= 127504 && x <= 127547 || x >= 127552 && x <= 127560 || x >= 131072 && x <= 196605 || x >= 196608 && x <= 262141;
};
// node_modules/.pnpm/fast-string-truncated-width@3.0.3/node_modules/fast-string-truncated-width/dist/index.js
const ANSI_RE = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]|\u001b\]8;[^;]*;.*?(?:\u0007|\u001b\u005c)/y;
const CONTROL_RE = /[\x00-\x08\x0A-\x1F\x7F-\x9F]{1,1000}/y;
const CJKT_WIDE_RE = /(?:(?![\uFF61-\uFF9F\uFF00-\uFFEF])[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Tangut}]){1,1000}/uy;
const TAB_RE = /\t{1,1000}/y;
const EMOJI_RE = /[\u{1F1E6}-\u{1F1FF}]{2}|\u{1F3F4}[\u{E0061}-\u{E007A}]{2}[\u{E0030}-\u{E0039}\u{E0061}-\u{E007A}]{1,3}\u{E007F}|(?:\p{Emoji}\uFE0F\u20E3?|\p{Emoji_Modifier_Base}\p{Emoji_Modifier}?|\p{Emoji_Presentation})(?:\u200D(?:\p{Emoji_Modifier_Base}\p{Emoji_Modifier}?|\p{Emoji_Presentation}|\p{Emoji}\uFE0F\u20E3?))*/uy;
const LATIN_RE = /(?:[\x20-\x7E\xA0-\xFF](?!\uFE0F)){1,1000}/y;
const MODIFIER_RE = /\p{M}+/gu;
const NO_TRUNCATION$1 = {
	limit: 1e400,
	ellipsis: ""
};
const getStringTruncatedWidth = (input, truncationOptions = {}, widthOptions = {}) => {
	const LIMIT = truncationOptions.limit ?? 1e400;
	const ELLIPSIS = truncationOptions.ellipsis ?? "";
	const ELLIPSIS_WIDTH = truncationOptions?.ellipsisWidth ?? (ELLIPSIS ? getStringTruncatedWidth(ELLIPSIS, NO_TRUNCATION$1, widthOptions).width : 0);
	const ANSI_WIDTH = 0;
	const CONTROL_WIDTH = widthOptions.controlWidth ?? 0;
	const TAB_WIDTH = widthOptions.tabWidth ?? 8;
	const EMOJI_WIDTH = widthOptions.emojiWidth ?? 2;
	const FULL_WIDTH_WIDTH = 2;
	const REGULAR_WIDTH = widthOptions.regularWidth ?? 1;
	const WIDE_WIDTH = widthOptions.wideWidth ?? FULL_WIDTH_WIDTH;
	const PARSE_BLOCKS = [
		[LATIN_RE, REGULAR_WIDTH],
		[ANSI_RE, ANSI_WIDTH],
		[CONTROL_RE, CONTROL_WIDTH],
		[TAB_RE, TAB_WIDTH],
		[EMOJI_RE, EMOJI_WIDTH],
		[CJKT_WIDE_RE, WIDE_WIDTH]
	];
	let indexPrev = 0;
	let index = 0;
	let length = input.length;
	let lengthExtra = 0;
	let truncationEnabled = false;
	let truncationIndex = length;
	let truncationLimit = Math.max(0, LIMIT - ELLIPSIS_WIDTH);
	let unmatchedStart = 0;
	let unmatchedEnd = 0;
	let width = 0;
	let widthExtra = 0;
	outer: while (true) {
		if (unmatchedEnd > unmatchedStart || index >= length && index > indexPrev) {
			const unmatched = input.slice(unmatchedStart, unmatchedEnd) || input.slice(indexPrev, index);
			lengthExtra = 0;
			for (const char of unmatched.replaceAll(MODIFIER_RE, "")) {
				const codePoint = char.codePointAt(0) || 0;
				if (isFullWidth(codePoint)) widthExtra = FULL_WIDTH_WIDTH;
				else if (isWideNotCJKTNotEmoji(codePoint)) widthExtra = WIDE_WIDTH;
				else widthExtra = REGULAR_WIDTH;
				if (width + widthExtra > truncationLimit) truncationIndex = Math.min(truncationIndex, Math.max(unmatchedStart, indexPrev) + lengthExtra);
				if (width + widthExtra > LIMIT) {
					truncationEnabled = true;
					break outer;
				}
				lengthExtra += char.length;
				width += widthExtra;
			}
			unmatchedStart = unmatchedEnd = 0;
		}
		if (index >= length) break outer;
		for (let i = 0, l = PARSE_BLOCKS.length; i < l; i++) {
			const [BLOCK_RE, BLOCK_WIDTH] = PARSE_BLOCKS[i];
			BLOCK_RE.lastIndex = index;
			if (BLOCK_RE.test(input)) {
				lengthExtra = BLOCK_RE === CJKT_WIDE_RE ? getCodePointsLength(input.slice(index, BLOCK_RE.lastIndex)) : BLOCK_RE === EMOJI_RE ? 1 : BLOCK_RE.lastIndex - index;
				widthExtra = lengthExtra * BLOCK_WIDTH;
				if (width + widthExtra > truncationLimit) truncationIndex = Math.min(truncationIndex, index + Math.floor((truncationLimit - width) / BLOCK_WIDTH));
				if (width + widthExtra > LIMIT) {
					truncationEnabled = true;
					break outer;
				}
				width += widthExtra;
				unmatchedStart = indexPrev;
				unmatchedEnd = index;
				index = indexPrev = BLOCK_RE.lastIndex;
				continue outer;
			}
		}
		index += 1;
	}
	return {
		width: truncationEnabled ? truncationLimit : width,
		index: truncationEnabled ? truncationIndex : length,
		truncated: truncationEnabled,
		ellipsed: truncationEnabled && LIMIT >= ELLIPSIS_WIDTH
	};
};
// node_modules/.pnpm/fast-string-width@3.0.2/node_modules/fast-string-width/dist/index.js
const NO_TRUNCATION = {
	limit: 1e400,
	ellipsis: "",
	ellipsisWidth: 0
};
const fastStringWidth = (input, options = {}) => {
	return getStringTruncatedWidth(input, NO_TRUNCATION, options).width;
};
// node_modules/.pnpm/fast-wrap-ansi@0.2.4/node_modules/fast-wrap-ansi/lib/main.js
const ESC$1 = "\x1B";
const CSI$1 = "";
const END_CODE = 39;
const ANSI_ESCAPE_BELL = "\x07";
const ANSI_CSI = "[";
const ANSI_OSC = "]";
const ANSI_SGR_TERMINATOR = "m";
const ANSI_ESCAPE_LINK = `${ANSI_OSC}8;;`;
const GROUP_REGEX = new RegExp(`(?:\\${ANSI_CSI}(?<code>\\d+)m|\\${ANSI_ESCAPE_LINK}(?<uri>[^${ANSI_ESCAPE_BELL}]*)${ANSI_ESCAPE_BELL})`, "y");
const ESC_REGEX = new RegExp(`[${ESC$1}${CSI$1}\n]`, "g");
const getClosingCode = (openingCode) => {
	if (openingCode >= 30 && openingCode <= 37) return 39;
	if (openingCode >= 90 && openingCode <= 97) return 39;
	if (openingCode >= 40 && openingCode <= 47) return 49;
	if (openingCode >= 100 && openingCode <= 107) return 49;
	if (openingCode === 1 || openingCode === 2) return 22;
	if (openingCode === 3) return 23;
	if (openingCode === 4) return 24;
	if (openingCode === 7) return 27;
	if (openingCode === 8) return 28;
	if (openingCode === 9) return 29;
	if (openingCode === 0) return 0;
};
const wrapAnsiCode = (code) => `${ESC$1}${ANSI_CSI}${code}${ANSI_SGR_TERMINATOR}`;
const wrapAnsiHyperlink = (url) => `${ESC$1}${ANSI_ESCAPE_LINK}${url}${ANSI_ESCAPE_BELL}`;
const segmenter = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : void 0;
const NON_ASCII_REGEX = /\P{ASCII}/u;
const wrapWord = (rows, word, columns) => {
	const characters = (segmenter && NON_ASCII_REGEX.test(word) ? Array.from(segmenter.segment(word), (segment) => segment.segment) : word)[Symbol.iterator]();
	let isInsideEscape = false;
	let isInsideLinkEscape = false;
	let lastRow = rows.at(-1);
	let visible = lastRow === void 0 ? 0 : fastStringWidth(lastRow);
	let currentCharacter = characters.next();
	let nextCharacter = characters.next();
	let rawCharacterIndex = 0;
	while (!currentCharacter.done) {
		const character = currentCharacter.value;
		const characterLength = fastStringWidth(character);
		if (visible + characterLength <= columns) rows[rows.length - 1] += character;
		else {
			rows.push(character);
			visible = 0;
		}
		if (character === ESC$1 || character === CSI$1) {
			isInsideEscape = true;
			isInsideLinkEscape = word.startsWith(ANSI_ESCAPE_LINK, rawCharacterIndex + 1);
		}
		if (isInsideEscape) {
			if (isInsideLinkEscape) {
				if (character === ANSI_ESCAPE_BELL) {
					isInsideEscape = false;
					isInsideLinkEscape = false;
				}
			} else if (character[0] === ANSI_SGR_TERMINATOR) isInsideEscape = false;
		} else {
			visible += characterLength;
			if (visible === columns && !nextCharacter.done) {
				rows.push("");
				visible = 0;
			}
		}
		currentCharacter = nextCharacter;
		nextCharacter = characters.next();
		rawCharacterIndex += character.length;
	}
	lastRow = rows.at(-1);
	if (!visible && lastRow !== void 0 && lastRow.length && rows.length > 1) rows[rows.length - 2] += rows.pop();
};
const NON_PRINTABLE_ASCII_REGEX = /[^\x20-\x7E]/;
const stringVisibleTrimSpacesRight = (string) => {
	if (!NON_PRINTABLE_ASCII_REGEX.test(string)) {
		let end = string.length;
		while (end && string.charCodeAt(end - 1) === 32) end--;
		return end === string.length ? string : string.slice(0, end);
	}
	const words = string.split(" ");
	let last = words.length;
	while (last) {
		if (fastStringWidth(words[last - 1])) break;
		last--;
	}
	if (last === words.length) return string;
	return words.slice(0, last).join(" ") + words.slice(last).join("");
};
const exec = (string, columns, options = {}) => {
	if (options.trim !== false && string.trim() === "") return "";
	let returnValue = "";
	let escapeCode;
	let escapeUrl;
	const words = string.split(" ");
	let rows = [""];
	let rowLength = 0;
	for (let index = 0; index < words.length; index++) {
		const word = words[index];
		if (options.trim !== false) {
			const row = rows.at(-1) ?? "";
			const trimmed = row.trimStart();
			if (row.length !== trimmed.length) {
				rows[rows.length - 1] = trimmed;
				rowLength = fastStringWidth(trimmed);
			}
		}
		if (index !== 0) {
			if (rowLength >= columns && (options.wordWrap === false || options.trim === false)) {
				rows.push("");
				rowLength = 0;
			}
			if (rowLength || options.trim === false) {
				rows[rows.length - 1] += " ";
				rowLength++;
			}
		}
		const wordLength = fastStringWidth(word);
		if (options.hard && wordLength > columns) {
			const remainingColumns = columns - rowLength;
			const breaksStartingThisLine = 1 + Math.floor((wordLength - remainingColumns - 1) / columns);
			if (Math.floor((wordLength - 1) / columns) < breaksStartingThisLine) rows.push("");
			wrapWord(rows, word, columns);
			rowLength = fastStringWidth(rows.at(-1) ?? "");
			continue;
		}
		if (rowLength + wordLength > columns && rowLength && wordLength) {
			if (options.wordWrap === false && rowLength < columns) {
				wrapWord(rows, word, columns);
				rowLength = fastStringWidth(rows.at(-1) ?? "");
				continue;
			}
			rows.push("");
			rowLength = 0;
		}
		if (rowLength + wordLength > columns && options.wordWrap === false) {
			wrapWord(rows, word, columns);
			rowLength = fastStringWidth(rows.at(-1) ?? "");
			continue;
		}
		rows[rows.length - 1] += word;
		rowLength += wordLength;
	}
	if (options.trim !== false) rows = rows.map((row) => stringVisibleTrimSpacesRight(row));
	const preString = rows.join("\n");
	const length = preString.length;
	const close = () => {
		if (escapeUrl) returnValue += wrapAnsiHyperlink("");
		const closingCode = escapeCode ? getClosingCode(escapeCode) : void 0;
		if (escapeCode && closingCode) returnValue += wrapAnsiCode(closingCode);
	};
	const reopen = () => {
		if (escapeCode && getClosingCode(escapeCode)) returnValue += wrapAnsiCode(escapeCode);
		if (escapeUrl) returnValue += wrapAnsiHyperlink(escapeUrl);
	};
	let i = 0;
	while (i < length) {
		ESC_REGEX.lastIndex = i;
		const special = ESC_REGEX.exec(preString);
		if (special === null) {
			returnValue += preString.slice(i);
			break;
		}
		const index = special.index;
		if (index > i) {
			returnValue += preString.slice(i, index);
			if (preString[index] === "\n") close();
		}
		const character = preString[index];
		returnValue += character;
		if (character === "\n") {
			if (preString[index + 1] === "\n") close();
			else reopen();
			i = index + 1;
			continue;
		}
		let end = index;
		GROUP_REGEX.lastIndex = index + 1;
		const groupsResult = GROUP_REGEX.exec(preString);
		if (groupsResult) {
			const groups = groupsResult.groups;
			if (groups?.code !== void 0) {
				const code = Number.parseFloat(groups.code);
				escapeCode = code === END_CODE ? void 0 : code;
			} else if (groups?.uri !== void 0) escapeUrl = groups.uri.length === 0 ? void 0 : groups.uri;
			returnValue += groupsResult[0];
			end += groupsResult[0].length;
		}
		if (preString[end + 1] === "\n") close();
		i = end + 1;
	}
	return returnValue;
};
const CRLF_OR_LF = /\r?\n/;
function wrapAnsi(string, columns, options) {
	return String(string).normalize().split(CRLF_OR_LF).map((line) => exec(line, columns, options)).join("\n");
}
// node_modules/.pnpm/sisteransi@2.0.1/node_modules/sisteransi/dist/index.js
const ESC = "\x1B";
const CSI = `${ESC}[`;
const cursor = {
	to(x, y) {
		if (y === void 0) return `${CSI}${x + 1}G`;
		return `${CSI}${y + 1};${x + 1}H`;
	},
	move(x, y) {
		let ret = "";
		if (x < 0) ret += `${CSI}${-x}D`;
		else if (x > 0) ret += `${CSI}${x}C`;
		if (y < 0) ret += `${CSI}${-y}A`;
		else if (y > 0) ret += `${CSI}${y}B`;
		return ret;
	},
	up: (count = 1) => count === 0 ? "" : `${CSI}${count}A`,
	down: (count = 1) => count === 0 ? "" : `${CSI}${count}B`,
	forward: (count = 1) => count === 0 ? "" : `${CSI}${count}C`,
	backward: (count = 1) => count === 0 ? "" : `${CSI}${count}D`,
	nextLine: (count = 1) => `${CSI}E`.repeat(count),
	prevLine: (count = 1) => `${CSI}F`.repeat(count),
	left: `${CSI}G`,
	hide: `${CSI}?25l`,
	show: `${CSI}?25h`,
	save: `${ESC}7`,
	restore: `${ESC}8`
};
const erase = {
	screen: `${CSI}2J`,
	up: (count = 1) => `${CSI}1J`.repeat(count),
	down: (count = 1) => `${CSI}J`.repeat(count),
	line: `${CSI}2K`,
	lineEnd: `${CSI}K`,
	lineStart: `${CSI}1K`,
	lines(count) {
		let clear = "";
		for (let i = 0; i < count; i++) clear += this.line + (i < count - 1 ? cursor.up() : "");
		if (count) clear += cursor.left;
		return clear;
	}
};
// node_modules/.pnpm/@clack+core@1.6.1/node_modules/@clack/core/dist/index.mjs
function findCursor(o, s, l) {
	if (!l.some((r) => !r.disabled)) return o;
	const t = o + s, n = Math.max(l.length - 1, 0), e = t < 0 ? n : t > n ? 0 : t;
	return l[e]?.disabled ? findCursor(e, s < 0 ? -1 : 1, l) : e;
}
function findTextCursor(o, s, l, i) {
	const t = i.split(`
`);
	let n = 0, e = o;
	for (const r of t) {
		if (e <= r.length) break;
		e -= r.length + 1, n++;
	}
	for (n = Math.max(0, Math.min(t.length - 1, n + l)), e = Math.min(e, t[n].length) + s; e < 0 && n > 0;) n--, e += t[n].length + 1;
	for (; e > t[n].length && n < t.length - 1;) e -= t[n].length + 1, n++;
	e = Math.max(0, Math.min(t[n].length, e));
	let h = 0;
	for (let r = 0; r < n; r++) h += t[r].length + 1;
	return h + e;
}
function diffLines(e, t) {
	if (e === t) return;
	const i = e.split(`
`), s = t.split(`
`), r = Math.max(i.length, s.length), f = [];
	for (let n = 0; n < r; n++) i[n] !== s[n] && f.push(n);
	return {
		lines: f,
		numLinesBefore: i.length,
		numLinesAfter: s.length,
		numLines: r
	};
}
function isInsideSurrogate(e, t) {
	return (e.codePointAt(t - 1) ?? 0) > 65535;
}
const settings = {
	actions: /* @__PURE__ */ new Set([
		"up",
		"down",
		"left",
		"right",
		"space",
		"enter",
		"cancel"
	]),
	aliases: /* @__PURE__ */ new Map([
		["k", "up"],
		["j", "down"],
		["h", "left"],
		["l", "right"],
		["", "cancel"],
		["escape", "cancel"]
	]),
	messages: {
		cancel: "Canceled",
		error: "Something went wrong"
	},
	withGuide: true,
	accessible: void 0,
	date: {
		monthNames: [...[
			"January",
			"February",
			"March",
			"April",
			"May",
			"June",
			"July",
			"August",
			"September",
			"October",
			"November",
			"December"
		]],
		messages: {
			required: "Please enter a valid date",
			invalidMonth: "There are only 12 months in a year",
			invalidDay: (n, e) => `There are only ${n} days in ${e}`,
			afterMin: (n) => `Date must be on or after ${n.toISOString().slice(0, 10)}`,
			beforeMax: (n) => `Date must be on or before ${n.toISOString().slice(0, 10)}`
		}
	}
};
function isAccessible(n) {
	if (n !== void 0) return n;
	if (settings.accessible !== void 0) return settings.accessible;
	const e = process.env.ACCESSIBLE;
	return e !== void 0 && e !== "" && e !== "0" && e !== "false";
}
function isActionKey(n, e) {
	if (typeof n == "string") return settings.aliases.get(n) === e;
	for (const s of n) if (s !== void 0 && isActionKey(s, e)) return true;
	return false;
}
const R = globalThis.process.platform.startsWith("win");
const CANCEL_SYMBOL = Symbol("clack:cancel");
function isCancel(e) {
	return e === CANCEL_SYMBOL;
}
function setRawMode(e, r) {
	const o = e;
	o.isTTY && o.setRawMode(r);
}
function block({ input: e = stdin, output: r = stdout, overwrite: o = true, hideCursor: n = true } = {}) {
	const s = f$2.createInterface({
		input: e,
		output: r,
		prompt: "",
		tabSize: 1
	});
	f$2.emitKeypressEvents(e, s), e instanceof ReadStream && e.isTTY && e.setRawMode(true);
	const t = (l, { name: i, sequence: p }) => {
		if (isActionKey([
			String(l),
			i,
			p
		], "cancel")) {
			n && r.write(cursor.show), process.exit(0);
			return;
		}
		if (!o) return;
		const c = i === "return" ? 0 : -1, a = i === "return" ? -1 : 0;
		f$2.moveCursor(r, c, a, () => {
			f$2.clearLine(r, 1, () => {
				e.once("keypress", t);
			});
		});
	};
	return n && r.write(cursor.hide), e.once("keypress", t), () => {
		e.off("keypress", t), n && r.write(cursor.show), e instanceof ReadStream && e.isTTY && !R && e.setRawMode(false), s.terminal = false, s.close();
	};
}
const getColumns = (e) => "columns" in e && typeof e.columns == "number" ? e.columns : 80, getRows = (e) => "rows" in e && typeof e.rows == "number" ? e.rows : 20;
function wrapTextWithPrefix(e, r, o, n = o, s = o, t) {
	return wrapAnsi(r, getColumns(e ?? stdout) - fastStringWidth(o), {
		hard: true,
		trim: false
	}).split(`
`).map((c, a, g) => {
		const m = t ? t(c, a) : c;
		return a === 0 ? `${n}${m}` : a === g.length - 1 ? `${s}${m}` : `${o}${m}`;
	}).join(`
`);
}
function runValidation(e, a) {
	if ("~standard" in e) {
		const n = e["~standard"].validate(a);
		return n instanceof Promise ? n.then((r) => r.issues?.at(0)?.message) : n.issues?.at(0)?.message;
	}
	return e(a);
}
var E = class {
	input;
	output;
	_abortSignal;
	rl;
	opts;
	_render;
	_track = false;
	_prevFrame = "";
	_subscribers = /* @__PURE__ */ new Map();
	_cursor = 0;
	state = "initial";
	error = "";
	value;
	userInput = "";
	/**
	* Whether accessible (static, screen-reader friendly) output is enabled for
	* this prompt, resolved from the `accessible` option, the global setting,
	* and the `ACCESSIBLE` env var.
	*/
	get accessible() {
		return isAccessible(this.opts.accessible);
	}
	constructor(t, e = true) {
		const { input: i = stdin, output: s = stdout, render: r, signal: n, ...o } = t;
		this.opts = o, this.onKeypress = this.onKeypress.bind(this), this.onInputEnd = this.onInputEnd.bind(this), this.close = this.close.bind(this), this.render = this.render.bind(this), this._render = r.bind(this), this._track = e, this._abortSignal = n, this.input = i, this.output = s;
	}
	/**
	* Unsubscribe all listeners
	*/
	unsubscribe() {
		this._subscribers.clear();
	}
	/**
	* Set a subscriber with opts
	* @param event - The event name
	*/
	setSubscriber(t, e) {
		const i = this._subscribers.get(t) ?? [];
		i.push(e), this._subscribers.set(t, i);
	}
	/**
	* Subscribe to an event
	* @param event - The event name
	* @param cb - The callback
	*/
	on(t, e) {
		this.setSubscriber(t, { cb: e });
	}
	/**
	* Subscribe to an event once
	* @param event - The event name
	* @param cb - The callback
	*/
	once(t, e) {
		this.setSubscriber(t, {
			cb: e,
			once: true
		});
	}
	/**
	* Emit an event with data
	* @param event - The event name
	* @param data - The data to pass to the callback
	*/
	emit(t, ...e) {
		const i = this._subscribers.get(t) ?? [], s = [];
		for (const r of i) r.cb(...e), r.once && s.push(() => i.splice(i.indexOf(r), 1));
		for (const r of s) r();
	}
	prompt() {
		return new Promise((t) => {
			if (this._abortSignal) {
				if (this._abortSignal.aborted) return this.state = "cancel", this.close(), t(CANCEL_SYMBOL);
				this._abortSignal.addEventListener("abort", this.#t, { once: true });
			}
			this.rl = f__default.createInterface({
				input: this.input,
				tabSize: 2,
				prompt: "",
				escapeCodeTimeout: 50,
				terminal: true
			}), this.rl.prompt(), this.opts.initialUserInput !== void 0 && this._setUserInput(this.opts.initialUserInput, true), this.input.on("keypress", this.onKeypress), setRawMode(this.input, true), this.output.on("resize", this.render), this.render(), this.once("submit", () => {
				this.output.write(cursor.show), this.output.off("resize", this.render), setRawMode(this.input, false), t(this.value);
			}), this.once("cancel", () => {
				this.output.write(cursor.show), this.output.off("resize", this.render), setRawMode(this.input, false), t(CANCEL_SYMBOL);
			}), this.input.readableEnded ? this.onInputEnd() : this.input.once("end", this.onInputEnd);
		});
	}
	onInputEnd() {
		this.state === "submit" || this.state === "cancel" || (this.state = "cancel", this.emit("finalize"), this.render(), this.close());
	}
	_isActionKey(t, e) {
		return t === "	";
	}
	_shouldSubmit(t, e) {
		return true;
	}
	_setValue(t) {
		this.value = t, this.emit("value", this.value);
	}
	_setUserInput(t, e) {
		this.userInput = t ?? "", this.emit("userInput", this.userInput), e && this._track && this.rl && (this.rl.write(this.userInput), this._cursor = this.rl.cursor);
	}
	_clearUserInput() {
		this.rl?.write(null, {
			ctrl: true,
			name: "u"
		}), this._setUserInput("");
	}
	async onKeypress(t, e) {
		if (this.state !== "validating") {
			if (this._track && e.name !== "return" && (e.name && this._isActionKey(t, e) && this.rl?.write(null, {
				ctrl: true,
				name: "h"
			}), this._cursor = this.rl?.cursor ?? 0, this._setUserInput(this.rl?.line)), this.state === "error" && (this.state = "active"), e?.name && (!this._track && settings.aliases.has(e.name) && this.emit("cursor", settings.aliases.get(e.name)), settings.actions.has(e.name) && this.emit("cursor", e.name)), t && (t.toLowerCase() === "y" || t.toLowerCase() === "n") && this.emit("confirm", t.toLowerCase() === "y"), this.emit("key", t, e), e?.name === "return" && this._shouldSubmit(t, e)) {
				if (this.opts.validate) {
					let i;
					try {
						const s = runValidation(this.opts.validate, this.value);
						s instanceof Promise ? (this.state = "validating", this.render(), i = await s) : i = s;
					} catch (s) {
						i = s instanceof Error ? s : String(s) || "Validation failed";
					}
					i && (this.error = i instanceof Error ? i.message : i, this.state = "error", this.rl?.write(this.userInput));
				}
				this.state !== "error" && (this.state = "submit");
			}
			isActionKey([
				t,
				e?.name,
				e?.sequence
			], "cancel") && (this.state = "cancel"), (this.state === "submit" || this.state === "cancel") && this.emit("finalize"), this.render(), (this.state === "submit" || this.state === "cancel") && this.close();
		}
	}
	#t = () => {
		this.state = "cancel", this.emit("finalize"), this.render(), this.close();
	};
	close() {
		this._abortSignal?.removeEventListener("abort", this.#t), this.input.unpipe(), this.input.removeListener("keypress", this.onKeypress), this.input.removeListener("end", this.onInputEnd), this.output.write(`
`), setRawMode(this.input, false), this.rl?.close(), this.rl = void 0, this.emit(`${this.state}`, this.value), this.unsubscribe();
	}
	restoreCursor() {
		const t = wrapAnsi(this._prevFrame, getColumns(this.output), {
			hard: true,
			trim: false
		}).split(`
`).length - 1;
		this.output.write(cursor.move(-999, t * -1));
	}
	render() {
		const t = wrapAnsi(this._render(this) ?? "", getColumns(this.output), {
			hard: true,
			trim: false
		});
		if (t !== this._prevFrame) {
			if (this.state === "initial") this.output.write(cursor.hide);
			else {
				const e = diffLines(this._prevFrame, t), i = getRows(this.output);
				if (this.restoreCursor(), e) {
					const s = Math.max(0, e.numLinesAfter - i), r = Math.max(0, e.numLinesBefore - i);
					let n = e.lines.find((o) => o >= s);
					if (n === void 0) {
						this._prevFrame = t;
						return;
					}
					if (e.lines.length === 1) {
						this.output.write(cursor.move(0, n - r)), this.output.write(erase.lines(1));
						const o = t.split(`
`);
						this.output.write(o[n]), this._prevFrame = t, this.output.write(cursor.move(0, o.length - n - 1));
						return;
					} else if (e.lines.length > 1) {
						if (s < r) n = s;
						else {
							const p = n - r;
							p > 0 && this.output.write(cursor.move(0, p));
						}
						this.output.write(erase.down());
						const m = t.split(`
`).slice(n);
						this.output.write(m.join(`
`)), this._prevFrame = t;
						return;
					}
				}
				this.output.write(erase.down());
			}
			this.output.write(t), this.state === "initial" && (this.state = "active"), this._prevFrame = t;
		}
	}
};
function m(l, e) {
	if (l === void 0 || e.length === 0) return 0;
	const i = e.findIndex((s) => s.value === l);
	return i !== -1 ? i : 0;
}
function g(l, e) {
	return (e.label ?? String(e.value)).toLowerCase().includes(l.toLowerCase());
}
function V(l, e) {
	if (e) return l ? e : e[0];
}
let T$1 = class T extends E {
	filteredOptions;
	multiple;
	isNavigating = false;
	selectedValues = [];
	focusedValue;
	#e = 0;
	#s = "";
	#t;
	#i;
	#n;
	#l;
	get cursor() {
		return this.#e;
	}
	get userInputWithCursor() {
		if (!this.userInput) return styleText(["inverse", "hidden"], "_");
		if (this._cursor >= this.userInput.length) return `${this.userInput}\u2588`;
		const e = this._cursor + (isInsideSurrogate(this.userInput, this._cursor + 1) ? 2 : 1), t = this.userInput.slice(0, this._cursor), i = this.userInput.slice(this._cursor, e), s = this.userInput.slice(e);
		return `${t}${styleText("inverse", i)}${s}`;
	}
	get options() {
		return typeof this.#i == "function" ? this.#i() : this.#i;
	}
	constructor(e) {
		super(e), this.#i = e.options, this.#n = e.placeholder, this.#l = e.completeOnTab === true;
		const t = this.options;
		this.filteredOptions = [...t], this.multiple = e.multiple === true, this.#t = typeof e.options == "function" ? e.filter : e.filter ?? g;
		let i;
		if (e.initialValue && Array.isArray(e.initialValue) && (this.multiple ? i = e.initialValue : i = e.initialValue.slice(0, 1)), i) for (const n of i) {
			const u = t.findIndex((o) => o.value === n);
			u !== -1 && (this.multiple || !t[u]?.disabled) && (this.toggleSelected(n), this.#e = u);
		}
		this.#e = findCursor(this.#e, 0, this.filteredOptions);
		const s = this.filteredOptions[this.#e];
		this.focusedValue = s?.disabled ? void 0 : s?.value, !this.multiple && this.selectedValues.length === 0 && this.focusedValue !== void 0 && (this.selectedValues = [this.focusedValue]), this.on("key", (n, u) => this.#u(n, u)), this.on("userInput", (n) => this.#o(n));
	}
	_isActionKey(e, t) {
		return e === "	" || this.multiple && this.isNavigating && t.name === "space" && e !== void 0 && e !== "";
	}
	#u(e, t) {
		const i = t.name === "up", s = t.name === "down", n = t.name === "return", u = this.userInput === "" || this.userInput === "	", o = this.#n, h = this.options, c = o !== void 0 && o !== "" && h.some((r) => !r.disabled && (this.#t ? this.#t(o, r) : true));
		if (t.name === "tab" && u && c) {
			this.userInput === "	" && this._clearUserInput(), this._setUserInput(o, true), this.isNavigating = false;
			return;
		}
		if (t.name === "tab" && this.#l && !this.multiple && this.focusedValue !== void 0) {
			const r = String(this.focusedValue);
			this._clearUserInput(), this._setUserInput(r, true), this.isNavigating = false;
			return;
		}
		i || s ? (this.#e = findCursor(this.#e, i ? -1 : 1, this.filteredOptions), this.focusedValue = this.filteredOptions[this.#e]?.value, this.multiple || (this.selectedValues = [this.focusedValue]), this.isNavigating = true) : n ? this.value = V(this.multiple, this.selectedValues) : this.multiple ? this.focusedValue !== void 0 && (t.name === "tab" || this.isNavigating && t.name === "space") ? this.toggleSelected(this.focusedValue) : this.isNavigating = false : (this.focusedValue && (this.selectedValues = [this.focusedValue]), this.isNavigating = false);
	}
	deselectAll() {
		this.selectedValues = [];
	}
	toggleSelected(e) {
		this.filteredOptions.length !== 0 && (this.multiple ? this.selectedValues.includes(e) ? this.selectedValues = this.selectedValues.filter((t) => t !== e) : this.selectedValues = [...this.selectedValues, e] : this.selectedValues = [e]);
	}
	#o(e) {
		if (e !== this.#s) {
			this.#s = e;
			const t = this.options;
			e && this.#t ? this.filteredOptions = t.filter((n) => this.#t?.(e, n)) : this.filteredOptions = [...t];
			const i = m(this.focusedValue, this.filteredOptions);
			this.#e = findCursor(i, 0, this.filteredOptions);
			const s = this.filteredOptions[this.#e];
			s && !s.disabled ? this.focusedValue = s.value : this.focusedValue = void 0, this.multiple || (this.focusedValue !== void 0 ? this.toggleSelected(this.focusedValue) : this.deselectAll());
		}
	}
};
var r = class extends E {
	get cursor() {
		return this.value ? 0 : 1;
	}
	get _value() {
		return this.cursor === 0;
	}
	constructor(t) {
		super(t, false), this.value = !!t.initialValue, this.on("userInput", () => {
			this.value = this._value;
		}), this.on("confirm", (i) => {
			this.output.write(cursor.move(0, -1)), this.value = i, this.state = "submit", this.close();
		}), this.on("cursor", () => {
			this.value = !this.value;
		});
	}
};
const l$1 = /* @__PURE__ */ new Set([
	"up",
	"down",
	"left",
	"right"
]);
function a(u) {
	const t = u.charCodeAt(0);
	return t === 127 || t < 32 && u !== "	" && u !== `
`;
}
var f = class extends E {
	#t = false;
	#s;
	focused = "editor";
	get userInputWithCursor() {
		if (this.state === "submit") return this.userInput;
		const t = this.userInput;
		if (this.cursor >= t.length) return `${t}\u2588`;
		const s = this.cursor + (isInsideSurrogate(t, this.cursor + 1) ? 2 : 1), r = t.slice(0, this.cursor), i = t.slice(this.cursor, s), e = t.slice(s);
		return i === `
` ? `${r}\u2588
${e}` : `${r}${styleText("inverse", i)}${e}`;
	}
	get cursor() {
		return this._cursor;
	}
	#r(t) {
		if (this.userInput.length === 0) {
			this._setUserInput(t);
			return;
		}
		this._setUserInput(this.userInput.slice(0, this.cursor) + t + this.userInput.slice(this.cursor));
	}
	#i(t) {
		const s = this.value ?? "";
		switch (t) {
			case "up":
				this._cursor = findTextCursor(this._cursor, 0, -1, s);
				return;
			case "down":
				this._cursor = findTextCursor(this._cursor, 0, 1, s);
				return;
			case "left":
				this._cursor = findTextCursor(this._cursor, -1, 0, s);
				return;
			case "right":
				this._cursor = findTextCursor(this._cursor, 1, 0, s);
				return;
		}
	}
	_shouldSubmit(t, s) {
		if (this.#s) return this.focused === "submit" ? true : (this.#r(`
`), this._cursor++, false);
		const r = this.#t;
		return this.#t = true, r && this.cursor === this.userInput.length ? (this.userInput[this.cursor - 1] === `
` && (this._setUserInput(this.userInput.slice(0, this.cursor - 1) + this.userInput.slice(this.cursor)), this._cursor--), true) : (this.#r(`
`), this._cursor++, false);
	}
	constructor(t) {
		const s = t.initialUserInput ?? t.initialValue;
		super({
			...t,
			initialUserInput: s
		}, false), s !== void 0 && (this._cursor = s.length), this.#s = t.showSubmit ?? false, this.on("key", (r, i) => {
			if (i?.name && l$1.has(i.name)) {
				this.#t = false, this.#i(i.name), isInsideSurrogate(this.userInput, this._cursor) && (this._cursor += i.name === "right" ? 1 : -1);
				return;
			}
			if (r === "	" && this.#s) {
				this.focused = this.focused === "editor" ? "submit" : "editor";
				return;
			}
			if (i?.name !== "return") {
				if (this.#t = false, i?.name === "backspace" && this.cursor > 0) {
					const e = this.cursor - (isInsideSurrogate(this.userInput, this.cursor - 1) ? 2 : 1);
					this._setUserInput(this.userInput.slice(0, e) + this.userInput.slice(this.cursor)), this._cursor = e;
					return;
				}
				if (i?.name === "delete" && this.cursor < this.userInput.length) {
					const e = this.cursor + (isInsideSurrogate(this.userInput, this.cursor + 1) ? 2 : 1);
					this._setUserInput(this.userInput.slice(0, this.cursor) + this.userInput.slice(e));
					return;
				}
				r && !a(r) && (this.#s && this.focused === "submit" && (this.focused = "editor"), this.#r(r ?? ""), this._cursor += r.length);
			}
		}), this.on("userInput", (r) => {
			this._setValue(r);
		}), this.on("finalize", () => {
			this.value || (this.value = t.defaultValue), this.value === void 0 && (this.value = "");
		});
	}
};
let n$1 = class n extends E {
	options;
	cursor = 0;
	get _value() {
		return this.options[this.cursor]?.value;
	}
	get _enabledOptions() {
		return this.options.filter((e) => e.disabled !== true);
	}
	toggleAll() {
		const e = this._enabledOptions.map((i) => i.value), t = this.value ?? [], s = t.filter((i) => !e.includes(i)), l = e.every((i) => t.includes(i));
		this.value = l ? s : [...s, ...e];
	}
	toggleInvert() {
		const e = this.value;
		if (!e) return;
		const t = this._enabledOptions.map((i) => i.value), s = e.filter((i) => !t.includes(i)), l = t.filter((i) => !e.includes(i));
		this.value = [...s, ...l];
	}
	toggleValue() {
		this.value === void 0 && (this.value = []);
		const e = this.value.includes(this._value);
		this.value = e ? this.value.filter((t) => t !== this._value) : [...this.value, this._value];
	}
	constructor(e) {
		super(e, false), this.options = e.options, this.value = [...e.initialValues ?? []];
		const t = Math.max(this.options.findIndex(({ value: s }) => s === e.cursorAt), 0);
		this.cursor = this.options[t]?.disabled ? findCursor(t, 1, this.options) : t, this.on("key", (s, l) => {
			l.name === "a" && this.toggleAll(), l.name === "i" && this.toggleInvert(), l.name === void 0 && s === "　" && this.toggleValue();
		}), this.on("cursor", (s) => {
			switch (s) {
				case "left":
				case "up":
					this.cursor = findCursor(this.cursor, -1, this.options);
					break;
				case "down":
				case "right":
					this.cursor = findCursor(this.cursor, 1, this.options);
					break;
				case "space": this.toggleValue();
			}
		});
	}
};
var n = class extends E {
	options;
	cursor = 0;
	get _selectedValue() {
		return this.options[this.cursor];
	}
	changeValue() {
		const e = this._selectedValue;
		this.value = e === void 0 ? void 0 : e.value;
	}
	constructor(e) {
		super(e, false), this.options = e.options;
		const o = this.options.findIndex(({ value: s }) => s === e.initialValue), t = o === -1 ? 0 : o;
		this.cursor = this.options[t]?.disabled ? findCursor(t, 1, this.options) : t, this.changeValue(), this.on("cursor", (s) => {
			switch (s) {
				case "left":
				case "up":
					this.cursor = findCursor(this.cursor, -1, this.options);
					break;
				case "down":
				case "right": this.cursor = findCursor(this.cursor, 1, this.options);
			}
			this.changeValue();
		});
	}
};
var l = class extends E {
	get userInputWithCursor() {
		if (this.state === "submit") return this.userInput;
		const t = this.userInput;
		if (this.cursor >= t.length) return `${this.userInput}\u2588`;
		const r = this.cursor + (isInsideSurrogate(t, this.cursor + 1) ? 2 : 1), s = t.slice(0, this.cursor), e = t.slice(this.cursor, r), i = t.slice(r);
		return `${s}${styleText("inverse", e)}${i}`;
	}
	get cursor() {
		return this._cursor;
	}
	constructor(t) {
		super({
			...t,
			initialUserInput: t.initialUserInput ?? t.initialValue
		}), this.on("userInput", (r) => {
			this._setValue(r);
		}), this.on("finalize", () => {
			this.value || (this.value = t.defaultValue), this.value === void 0 && (this.value = "");
		});
	}
};
// node_modules/.pnpm/@clack+prompts@1.9.1/node_modules/@clack/prompts/dist/index.mjs
function isUnicodeSupported() {
	if (process$1.platform !== "win32") return process$1.env.TERM !== "linux";
	return Boolean(process$1.env.CI) || Boolean(process$1.env.WT_SESSION) || Boolean(process$1.env.TERMINUS_SUBLIME) || process$1.env.ConEmuTask === "{cmd::Cmder}" || process$1.env.TERM_PROGRAM === "Terminus-Sublime" || process$1.env.TERM_PROGRAM === "vscode" || process$1.env.TERM === "xterm-256color" || process$1.env.TERM === "alacritty" || process$1.env.TERMINAL_EMULATOR === "JetBrains-JediTerm";
}
const unicode = isUnicodeSupported(), isCI = () => process.env.CI === "true", unicodeOr = (o, e) => unicode ? o : e, S_STEP_ACTIVE = unicodeOr("◆", "*"), S_STEP_CANCEL = unicodeOr("■", "x"), S_STEP_ERROR = unicodeOr("▲", "x"), S_STEP_SUBMIT = unicodeOr("◇", "o"), S_BAR = unicodeOr("│", "|"), S_BAR_END = unicodeOr("└", "—"), S_RADIO_ACTIVE = unicodeOr("●", ">"), S_RADIO_INACTIVE = unicodeOr("○", " "), S_CHECKBOX_ACTIVE = unicodeOr("◻", "[•]"), S_CHECKBOX_SELECTED = unicodeOr("◼", "[+]"), S_CHECKBOX_INACTIVE = unicodeOr("◻", "[ ]"), S_INFO = unicodeOr("●", "•"), S_SUCCESS = unicodeOr("◆", "*"), S_WARN = unicodeOr("▲", "!"), S_ERROR = unicodeOr("■", "x"), symbol = (o) => {
	switch (o) {
		case "initial":
		case "active": return styleText("cyan", S_STEP_ACTIVE);
		case "cancel": return styleText("red", S_STEP_CANCEL);
		case "error": return styleText("yellow", S_STEP_ERROR);
		case "submit": return styleText("green", S_STEP_SUBMIT);
		case "validating": return styleText("dim", S_STEP_ACTIVE);
	}
}, symbolBar = (o) => {
	switch (o) {
		case "initial":
		case "active": return styleText("cyan", S_BAR);
		case "cancel": return styleText("red", S_BAR);
		case "error": return styleText("yellow", S_BAR);
		case "submit": return styleText("green", S_BAR);
	}
};
function formatInstructionFooter(o, e, n) {
	const s = e ? `${styleText("cyan", S_BAR)}  ` : "", r = wrapTextWithPrefix(n, o.join(" • "), s).split(`
`);
	return e && r.push(styleText("cyan", S_BAR_END)), r;
}
const E$1 = (l, e, w, p, b, C = false) => {
	let r = e, O = 0;
	if (C) for (let i = p - 1; i >= w; i--) {
		const m = l[i];
		if (m && (r -= m.length), O++, r <= b) break;
	}
	else for (let i = w; i < p; i++) {
		const m = l[i];
		if (m && (r -= m.length), O++, r <= b) break;
	}
	return {
		lineCount: r,
		removals: O
	};
};
const limitOptions = ({ cursor: l, options: e, style: w, output: p = process.stdout, maxItems: b = Number.POSITIVE_INFINITY, columnPadding: C = 0, rowPadding: r = 4 }) => {
	const i = getColumns(p) - C, m = getRows(p), M = styleText("dim", "..."), v = Math.max(m - r, 0), a = Math.max(Math.min(b, v), 5);
	let f = 0;
	l >= a - 3 && (f = Math.max(Math.min(l - a + 3, e.length - a), 0));
	let d = a < e.length && f > 0, c = a < e.length && f + a < e.length;
	const I = Math.min(f + a, e.length), s = [];
	let g = 0;
	d && g++, c && g++;
	const T = f + (d ? 1 : 0), W = I - (c ? 1 : 0);
	for (let t = T; t < W; t++) {
		const n = e[t], h = wrapAnsi(n !== void 0 ? w(n, t === l) : "", i, {
			hard: true,
			trim: false
		}).split(`
`);
		s.push(h), g += h.length;
	}
	if (g > v) {
		let t = 0, n = 0, o = g;
		const h = l - T;
		let u = v;
		const L = () => E$1(s, o, 0, h, u), y = () => E$1(s, o, h + 1, s.length, u, true);
		d ? ({lineCount: o, removals: t} = L(), o > u && (c || (u -= 1), {lineCount: o, removals: n} = y())) : (c || (u -= 1), {lineCount: o, removals: n} = y(), o > u && (u -= 1, {lineCount: o, removals: t} = L())), t > 0 && (d = true, s.splice(0, t)), n > 0 && (c = true, s.splice(s.length - n, n));
	}
	const x = [];
	d && x.push(M);
	for (const t of s) for (const n of t) x.push(n);
	return c && x.push(M), x;
};
function P(t, c) {
	if (!t) return true;
	const n = (c.label ?? String(c.value ?? "")).toLowerCase(), i = (c.hint ?? "").toLowerCase(), r = String(c.value).toLowerCase(), o = t.toLowerCase();
	return n.includes(o) || i.includes(o) || r.includes(o);
}
const autocompleteMultiselect = (t) => {
	const c = (i, r, o, m) => {
		const p = o.includes(i.value), $ = i.label ?? String(i.value ?? ""), l = i.hint && m !== void 0 && i.value === m ? styleText("dim", ` (${i.hint})`) : "", s = p ? styleText("green", S_CHECKBOX_SELECTED) : styleText("dim", S_CHECKBOX_INACTIVE);
		return i.disabled ? `${styleText("gray", S_CHECKBOX_INACTIVE)} ${styleText(["strikethrough", "gray"], $)}` : r ? `${s} ${$}${l}` : `${s} ${styleText("dim", $)}`;
	}, n = new T$1({
		options: t.options,
		multiple: true,
		placeholder: t.placeholder,
		filter: t.filter ?? ((i, r) => P(i, r)),
		validate: () => {
			if (t.required && n.selectedValues.length === 0) return "Please select at least one item";
		},
		initialValue: t.initialValues,
		signal: t.signal,
		input: t.input,
		output: t.output,
		render() {
			const i = t.withGuide ?? settings.withGuide, r = `${i ? `${styleText("gray", S_BAR)}
` : ""}${symbol(this.state)}  ${t.message}
`, o = this.userInput, m = t.placeholder, p = o === "" && m !== void 0, $ = this.isNavigating || p ? styleText("dim", p ? m : o) : this.userInputWithCursor, l = this.options, s = this.filteredOptions.length !== l.length ? styleText("dim", ` (${this.filteredOptions.length} match${this.filteredOptions.length === 1 ? "" : "es"})`) : "";
			switch (this.state) {
				case "submit": return `${r}${i ? `${styleText("gray", S_BAR)}  ` : ""}${styleText("dim", `${this.selectedValues.length} items selected`)}`;
				case "cancel": return `${r}${i ? `${styleText("gray", S_BAR)}  ` : ""}${styleText(["strikethrough", "dim"], o)}`;
				default: {
					const a = this.state === "error" ? "yellow" : "cyan", u = i ? `${styleText(a, S_BAR)}  ` : "", V = i ? styleText(a, S_BAR_END) : "", b = [
						`${styleText("dim", "↑/↓")} to navigate`,
						`${styleText("dim", this.isNavigating ? "Space/Tab:" : "Tab:")} select`,
						`${styleText("dim", "Enter:")} confirm`,
						`${styleText("dim", "Type:")} to search`
					], y = this.filteredOptions.length === 0 && o ? [`${u}${styleText("yellow", "No matches found")}`] : [], S = this.state === "error" ? [`${u}${styleText("yellow", this.error)}`] : [], g = [
						...`${r}${i ? styleText(a, S_BAR) : ""}`.split(`
`),
						`${u}${styleText("dim", "Search:")} ${$}${s}`,
						...y,
						...S
					], O = [`${u}${b.join(" • ")}`, V], d = limitOptions({
						cursor: this.cursor,
						options: this.filteredOptions,
						style: (f, L) => c(f, L, this.selectedValues, this.focusedValue),
						maxItems: t.maxItems,
						output: t.output,
						rowPadding: g.length + O.length
					});
					return [
						...g,
						...d.map((f) => `${u}${f}`),
						...O
					].join(`
`);
				}
			}
		}
	});
	return n.prompt();
};
const confirm = (e) => {
	const a = e.active ?? "Yes", s = e.inactive ?? "No";
	return new r({
		active: a,
		inactive: s,
		signal: e.signal,
		input: e.input,
		output: e.output,
		initialValue: e.initialValue ?? true,
		render() {
			const i = e.withGuide ?? settings.withGuide, l = `${symbol(this.state)}  `, u = i ? `${symbolBar(this.state)}  ` : "", f = wrapTextWithPrefix(e.output, e.message, u, l), o = `${i ? `${styleText("gray", S_BAR)}
` : ""}${f}
`, c = this.value ? a : s;
			switch (this.state) {
				case "submit": return `${o}${i ? `${styleText("gray", S_BAR)}  ` : ""}${styleText("dim", c)}`;
				case "cancel": return `${o}${i ? `${styleText("gray", S_BAR)}  ` : ""}${styleText(["strikethrough", "dim"], c)}${i ? `
${styleText("gray", S_BAR)}` : ""}`;
				default: {
					const r = i ? `${styleText("cyan", S_BAR)}  ` : "", d = i ? styleText("cyan", S_BAR_END) : "";
					return `${o}${r}${this.value ? `${styleText("green", S_RADIO_ACTIVE)} ${a}` : `${styleText("dim", S_RADIO_INACTIVE)} ${styleText("dim", a)}`}${e.vertical ? i ? `
${styleText("cyan", S_BAR)}  ` : `
` : ` ${styleText("dim", "/")} `}${this.value ? `${styleText("dim", S_RADIO_INACTIVE)} ${styleText("dim", s)}` : `${styleText("green", S_RADIO_ACTIVE)} ${s}`}
${d}
`;
				}
			}
		}
	}).prompt();
};
const MULTISELECT_INSTRUCTIONS = [
	`${styleText("dim", "↑/↓")} to navigate`,
	`${styleText("dim", "Space:")} select`,
	`${styleText("dim", "Enter:")} confirm`
];
const d = (i, a) => i.split(`
`).map((m) => a(m)).join(`
`);
const multiselect = (i) => {
	const a = (t, u) => {
		const s = t.label ?? String(t.value);
		return u === "disabled" || u === "disabled-selected" ? `${styleText("gray", u === "disabled" ? S_CHECKBOX_INACTIVE : S_CHECKBOX_SELECTED)} ${d(s, ($) => styleText(["strikethrough", "gray"], $))}${t.hint ? ` ${styleText("dim", `(${t.hint ?? "disabled"})`)}` : ""}` : u === "active" ? `${styleText("cyan", S_CHECKBOX_ACTIVE)} ${s}${t.hint ? ` ${styleText("dim", `(${t.hint})`)}` : ""}` : u === "selected" ? `${styleText("green", S_CHECKBOX_SELECTED)} ${d(s, (o) => styleText("dim", o))}${t.hint ? ` ${styleText("dim", `(${t.hint})`)}` : ""}` : u === "cancelled" ? `${d(s, (o) => styleText(["strikethrough", "dim"], o))}` : u === "active-selected" ? `${styleText("green", S_CHECKBOX_SELECTED)} ${s}${t.hint ? ` ${styleText("dim", `(${t.hint})`)}` : ""}` : u === "submitted" ? `${d(s, (o) => styleText("dim", o))}` : `${styleText("dim", S_CHECKBOX_INACTIVE)} ${d(s, (o) => styleText("dim", o))}`;
	}, m = i.required ?? true, v = i.showInstructions ?? true;
	return new n$1({
		options: i.options,
		signal: i.signal,
		input: i.input,
		output: i.output,
		initialValues: i.initialValues,
		required: m,
		cursorAt: i.cursorAt,
		validate(t) {
			if (m && (t === void 0 || t.length === 0)) return `Please select at least one option.
${styleText("reset", styleText("dim", `Press ${styleText([
				"gray",
				"bgWhite",
				"inverse"
			], " space ")} to select, ${styleText("gray", styleText("bgWhite", styleText("inverse", " enter ")))} to submit`))}`;
		},
		render() {
			const t = i.withGuide ?? settings.withGuide, u = wrapTextWithPrefix(i.output, i.message, t ? `${symbolBar(this.state)}  ` : "", `${symbol(this.state)}  `), s = `${t ? `${styleText("gray", S_BAR)}
` : ""}${u}
`, o = this.value ?? [], $ = (n, l) => {
				const r = o.includes(n.value);
				return n.disabled ? a(n, r ? "disabled-selected" : "disabled") : l && r ? a(n, "active-selected") : r ? a(n, "selected") : a(n, l ? "active" : "inactive");
			};
			switch (this.state) {
				case "submit": {
					const n = this.options.filter(({ value: r }) => o.includes(r)).map((r) => a(r, "submitted")).join(styleText("dim", ", ")) || styleText("dim", "none");
					return `${s}${wrapTextWithPrefix(i.output, n, t ? `${styleText("gray", S_BAR)}  ` : "")}`;
				}
				case "cancel": {
					const n = this.options.filter(({ value: r }) => o.includes(r)).map((r) => a(r, "cancelled")).join(styleText("dim", ", "));
					if (n.trim() === "") return `${s}${styleText("gray", S_BAR)}`;
					return `${s}${wrapTextWithPrefix(i.output, n, t ? `${styleText("gray", S_BAR)}  ` : "")}${t ? `
${styleText("gray", S_BAR)}` : ""}`;
				}
				case "error": {
					const n = t ? `${styleText("yellow", S_BAR)}  ` : "", l$1 = this.error.split(`
`).map((h, S) => S === 0 ? `${t ? `${styleText("yellow", S_BAR_END)}  ` : ""}${styleText("yellow", h)}` : `   ${h}`).join(`
`), r = s.split(`
`).length, p = l$1.split(`
`).length + 1;
					return `${s}${n}${limitOptions({
						output: i.output,
						options: this.options,
						cursor: this.cursor,
						maxItems: i.maxItems,
						columnPadding: fastStringWidth(n),
						rowPadding: r + p,
						style: $
					}).join(`
${n}`)}
${l$1}
`;
				}
				default: {
					const n = t ? `${styleText("cyan", S_BAR)}  ` : "", l$1 = s.split(`
`).length, r = v ? formatInstructionFooter(MULTISELECT_INSTRUCTIONS, t, i.output) : t ? [styleText("cyan", S_BAR_END)] : [], p = r.join(`
`), h = r.length + 1;
					return `${s}${n}${limitOptions({
						output: i.output,
						options: this.options,
						cursor: this.cursor,
						maxItems: i.maxItems,
						columnPadding: fastStringWidth(n),
						rowPadding: l$1 + h,
						style: $
					}).join(`
${n}`)}
${p}
`;
				}
			}
		}
	}).prompt();
};
const log = {
	message: (s = [], { symbol: e = styleText("gray", S_BAR), secondarySymbol: r = styleText("gray", S_BAR), output: m = process.stdout, spacing: l = 1, withGuide: c } = {}) => {
		const t = [], o = c ?? settings.withGuide, f = o ? r : "", O = o ? `${e}  ` : "", u = o ? `${r}  ` : "";
		for (let i = 0; i < l; i++) t.push(f);
		const g = Array.isArray(s) ? s : s.split(`
`);
		if (g.length > 0) {
			const [i, ...y] = g;
			i.length > 0 ? t.push(`${O}${i}`) : t.push(o ? e : "");
			for (const p of y) p.length > 0 ? t.push(`${u}${p}`) : t.push(o ? r : "");
		}
		m.write(`${t.join(`
`)}
`);
	},
	info: (s, e) => {
		log.message(s, {
			...e,
			symbol: styleText("blue", S_INFO)
		});
	},
	success: (s, e) => {
		log.message(s, {
			...e,
			symbol: styleText("green", S_SUCCESS)
		});
	},
	step: (s, e) => {
		log.message(s, {
			...e,
			symbol: styleText("green", S_STEP_SUBMIT)
		});
	},
	warn: (s, e) => {
		log.message(s, {
			...e,
			symbol: styleText("yellow", S_WARN)
		});
	},
	/** alias for `log.warn()`. */
	warning: (s, e) => {
		log.warn(s, e);
	},
	error: (s, e) => {
		log.message(s, {
			...e,
			symbol: styleText("red", S_ERROR)
		});
	}
};
const cancel = (o, t) => {
	const e = t?.output ?? process.stdout, i = t?.withGuide ?? settings.withGuide ? `${styleText("gray", S_BAR_END)}  ` : "";
	e.write(`${i}${styleText("red", o ?? settings.messages.cancel)}

`);
}, outro = (o = "", t) => {
	const e = t?.output ?? process.stdout, i = t?.withGuide ?? settings.withGuide ? `${styleText("gray", S_BAR)}
${styleText("gray", S_BAR_END)}  ` : "";
	e.write(`${i}${o}

`);
};
const multiline = (e) => new f({
	validate: e.validate,
	placeholder: e.placeholder,
	defaultValue: e.defaultValue,
	initialValue: e.initialValue,
	showSubmit: e.showSubmit,
	output: e.output,
	signal: e.signal,
	input: e.input,
	render() {
		const i = e?.withGuide ?? settings.withGuide, h = wrapTextWithPrefix(e.output, e.message, i ? `${symbolBar(this.state)}  ` : "", `${symbol(this.state)}  `), a = `${i ? `${styleText("gray", S_BAR)}
` : ""}${h}
`, f = e.placeholder && e.placeholder.length > 0 ? styleText("inverse", e.placeholder[0]) + styleText("dim", e.placeholder.slice(1)) : styleText(["inverse", "hidden"], "_"), c = this.userInput ? this.userInputWithCursor : f, s = this.value ?? "", d = e.showSubmit ? `
  ${styleText(this.focused === "submit" ? "cyan" : "dim", "[ submit ]")}` : "";
		switch (this.state) {
			case "error": {
				const n = `${styleText("yellow", S_BAR)}  `;
				return `${a}${i ? wrapTextWithPrefix(e.output, c, n, void 0) : c}
${styleText("yellow", S_BAR_END)}  ${styleText("yellow", this.error)}${d}
`;
			}
			case "submit": {
				const n = `${styleText("gray", S_BAR)}  `;
				return `${a}${i ? wrapTextWithPrefix(e.output, s, n, void 0, void 0, (u) => styleText("dim", u)) : s ? styleText("dim", s) : ""}`;
			}
			case "cancel": {
				const n = `${styleText("gray", S_BAR)}  `;
				return `${a}${i ? wrapTextWithPrefix(e.output, s, n, void 0, void 0, (u) => styleText(["strikethrough", "dim"], u)) : s ? styleText(["strikethrough", "dim"], s) : ""}`;
			}
			default: {
				const n = i ? `${styleText("cyan", S_BAR)}  ` : "", r = i ? styleText("cyan", S_BAR_END) : "";
				return `${a}${i ? wrapTextWithPrefix(e.output, c, n) : c}
${r}${d}
`;
			}
		}
	}
}).prompt();
const Y = 3e4, Z = (c) => styleText("magenta", c);
const spinner = ({ indicator: c = "dots", onCancel: b, output: n = process.stdout, cancelMessage: u, errorMessage: C, frames: M = unicode ? [
	"◒",
	"◐",
	"◓",
	"◑"
] : [
	"•",
	"o",
	"O",
	"0"
], delay: H = unicode ? 80 : 120, signal: g, ...$ } = {}) => {
	const E = isCI(), h = isAccessible($.accessible);
	let x, I, p = false, l = false, s = "", T, y = "", v = performance.now();
	const B = $?.styleFrame ?? Z, w = (e) => {
		const r = e > 1 ? C ?? settings.messages.error : u ?? settings.messages.cancel;
		l = e === 1, p && (m(r, e), l && typeof b == "function" && b());
	}, S = () => w(2), a = () => w(1), N = () => {
		process.on("uncaughtExceptionMonitor", S), process.on("unhandledRejection", S), process.on("SIGINT", a), process.on("SIGTERM", a), process.on("exit", w), g && g.addEventListener("abort", a);
	}, P = () => {
		process.removeListener("uncaughtExceptionMonitor", S), process.removeListener("unhandledRejection", S), process.removeListener("SIGINT", a), process.removeListener("SIGTERM", a), process.removeListener("exit", w), g && g.removeEventListener("abort", a);
	}, R = () => {
		if (T === void 0) return;
		E && n.write(`
`);
		const r = wrapAnsi(y, getColumns(n), {
			hard: true,
			trim: false
		}).split(`
`);
		r.length > 1 && n.write(cursor.up(r.length - 1)), n.write(cursor.to(0)), n.write(erase.down());
	}, L = (e) => e.replace(/\.+$/, ""), _ = (e) => {
		const r = (performance.now() - e) / 1e3, i = Math.floor(r / 60), t = Math.floor(r % 60);
		return i > 0 ? `[${i}m ${t}s]` : `[${t}s]`;
	}, D = $.withGuide ?? settings.withGuide, j = (e = "") => {
		if (p = true, l = false, s = L(e), v = performance.now(), N(), h) {
			s !== "" && n.write(`${s}
`), I = setInterval(() => {
				n.write(s === "" ? `still working
` : `still working: ${s}
`);
			}, Y);
			return;
		}
		x = block({ output: n }), D && n.write(`${styleText("gray", S_BAR)}
`);
		let r = 0, i = 0;
		I = setInterval(() => {
			if (E && s === T) return;
			R(), T = s;
			const t = B(M[r]);
			let o;
			if (E) o = `${t}  ${s}...`;
			else if (c === "timer") o = `${t}  ${s} ${_(v)}`;
			else {
				const J = ".".repeat(Math.floor(i)).slice(0, 3);
				o = `${t}  ${s}${J}`;
			}
			const A = wrapAnsi(o, getColumns(n), {
				hard: true,
				trim: false
			});
			y = A, n.write(A), r = r + 1 < M.length ? r + 1 : 0, i = i < 4 ? i + .125 : 0;
		}, H);
	}, m = (e = "", r = 0, i = false) => {
		if (p) {
			if (p = false, l = r === 1, clearInterval(I), h || R(), s = e ?? s, !i) if (h) {
				const t = r === 1 ? u ?? settings.messages.cancel : r === 2 ? C ?? settings.messages.error : "Done", o = s || t;
				c === "timer" ? n.write(`${o} ${_(v)}
`) : n.write(`${o}
`);
			} else {
				const t = r === 0 ? styleText("green", S_STEP_SUBMIT) : r === 1 ? styleText("red", S_STEP_CANCEL) : styleText("red", S_STEP_ERROR);
				c === "timer" ? n.write(`${t}  ${s} ${_(v)}
`) : n.write(`${t}  ${s}
`);
			}
			P(), x?.();
		}
	};
	return {
		start: j,
		stop: (e = "") => m(e, 0),
		message: (e = "") => {
			s = L(e ?? s);
		},
		cancel: (e = "") => m(e, 1),
		error: (e = "") => m(e, 2),
		clear: () => m("", 0, true),
		get isCancelled() {
			return l;
		}
	};
};
const SELECT_INSTRUCTIONS = [`${styleText("dim", "↑/↓")} to navigate`, `${styleText("dim", "Enter:")} confirm`];
const c = (t, o) => t.includes(`
`) ? t.split(`
`).map((d) => o(d)).join(`
`) : o(t);
const select = (t) => {
	const o = (n, m) => {
		if (n === void 0) return "";
		const s = n.label ?? String(n.value);
		switch (m) {
			case "disabled": return `${styleText("gray", S_RADIO_INACTIVE)} ${c(s, (i) => styleText("gray", i))}${n.hint ? ` ${styleText("dim", `(${n.hint ?? "disabled"})`)}` : ""}`;
			case "selected": return `${c(s, (i) => styleText("dim", i))}`;
			case "active": return `${styleText("green", S_RADIO_ACTIVE)} ${s}${n.hint ? ` ${styleText("dim", `(${n.hint})`)}` : ""}`;
			case "cancelled": return `${c(s, (i) => styleText(["strikethrough", "dim"], i))}`;
			default: return `${styleText("dim", S_RADIO_INACTIVE)} ${c(s, (i) => styleText("dim", i))}`;
		}
	}, d = t.showInstructions ?? true;
	return new n({
		options: t.options,
		signal: t.signal,
		input: t.input,
		output: t.output,
		initialValue: t.initialValue,
		render() {
			const n = t.withGuide ?? settings.withGuide, m = `${symbol(this.state)}  `, s = `${symbolBar(this.state)}  `, i = wrapTextWithPrefix(t.output, t.message, s, m), l$1 = `${n ? `${styleText("gray", S_BAR)}
` : ""}${i}
`;
			switch (this.state) {
				case "submit": {
					const r = n ? `${styleText("gray", S_BAR)}  ` : "";
					return `${l$1}${wrapTextWithPrefix(t.output, o(this.options[this.cursor], "selected"), r)}`;
				}
				case "cancel": {
					const r = n ? `${styleText("gray", S_BAR)}  ` : "";
					return `${l$1}${wrapTextWithPrefix(t.output, o(this.options[this.cursor], "cancelled"), r)}${n ? `
${styleText("gray", S_BAR)}` : ""}`;
				}
				default: {
					const r = n ? `${styleText("cyan", S_BAR)}  ` : "", a = l$1.split(`
`).length, $ = d ? formatInstructionFooter(SELECT_INSTRUCTIONS, n, t.output) : n ? [styleText("cyan", S_BAR_END)] : [], f = $.join(`
`), b = $.length + 1;
					return `${l$1}${r}${limitOptions({
						output: t.output,
						cursor: this.cursor,
						options: this.options,
						maxItems: t.maxItems,
						columnPadding: fastStringWidth(r),
						rowPadding: a + b,
						style: (g, x) => o(g, g.disabled ? "disabled" : x ? "active" : "inactive")
					}).join(`
${r}`)}
${f}
`;
				}
			}
		}
	}).prompt();
};
`${styleText("gray", S_BAR)}`;
const text = (t) => new l({
	validate: t.validate,
	placeholder: t.placeholder,
	defaultValue: t.defaultValue,
	initialValue: t.initialValue,
	output: t.output,
	signal: t.signal,
	input: t.input,
	render() {
		const r = t?.withGuide ?? settings.withGuide, d = wrapTextWithPrefix(t.output, t.message, r ? `${symbolBar(this.state)}  ` : "", `${symbol(this.state)}  `), l = `${r ? `${styleText("gray", S_BAR)}
` : ""}${d}
`, $ = t.placeholder && t.placeholder.length > 0 ? styleText("inverse", t.placeholder[0]) + styleText("dim", t.placeholder.slice(1)) : styleText(["inverse", "hidden"], "_"), o = this.userInput ? this.userInputWithCursor : $, s = this.value ?? "";
		switch (this.state) {
			case "validating": {
				const n = r ? `${styleText("cyan", S_BAR)}  ` : "", i = r ? styleText("cyan", S_BAR_END) : "";
				return `${l}${n}${styleText("dim", o)}
${i}  ${styleText("dim", "Validating...")}
`;
			}
			case "error": {
				const n = this.error ? `  ${styleText("yellow", this.error)}` : "", i = r ? `${styleText("yellow", S_BAR)}  ` : "", c = r ? styleText("yellow", S_BAR_END) : "";
				return `${l.trim()}
${i}${o}
${c}${n}
`;
			}
			case "submit": {
				const n = s ? `${r ? "  " : ""}${styleText("dim", s)}` : "";
				return `${l}${r ? styleText("gray", S_BAR) : ""}${n}`;
			}
			case "cancel": {
				const n = s ? `  ${styleText(["strikethrough", "dim"], s)}` : "", i = r ? styleText("gray", S_BAR) : "";
				return `${l}${i}${n}${s.trim() ? `
${i}` : ""}`;
			}
			default: return `${l}${r ? `${styleText("cyan", S_BAR)}  ` : ""}${o}
${r ? styleText("cyan", S_BAR_END) : ""}
`;
		}
	}
}).prompt();
// node_modules/.pnpm/ts-utility-kit@2.1.2/node_modules/ts-utility-kit/dist/option/index.js
const basic = {
	OPTION_SOME: "some",
	OPTION_NONE: "none"
};
/**
* Creates an `Option` containing a value.
*
* @template T Type of the stored value.
* @param value Non-nullable value to store.
* @returns A value-present `Option<T>`.
*/
function createSome(value) {
	return {
		kind: basic.OPTION_SOME,
		value
	};
}
/**
* Creates an empty `Option`.
*
* @template T Expected value type.
* @returns An empty `Option<NonNullable<T>>`.
*/
function createNone() {
	return { kind: basic.OPTION_NONE };
}
/**
* Type guard that checks whether an `Option` contains a value.
*
* @template T Type of the stored value.
* @param option `Option` value to inspect.
* @returns `true` when the option contains a value, allowing safe access to `value`.
*/
function isSome(option) {
	return option.kind === basic.OPTION_SOME;
}
/**
* Type guard that checks whether an `Option` is empty.
*
* @template T Expected value type.
* @param option `Option` value to inspect.
* @returns `true` when the option is empty.
*/
function isNone(option) {
	return option.kind === basic.OPTION_NONE;
}
/**
* Converts `null` or `undefined` into `None`, and every other value into `Some`.
*
* @template T Type of the value being converted.
* @param value Value to wrap in an `Option`.
* @returns `None` for `null` or `undefined`, otherwise `Some`.
*/
function optionConversion(value) {
	if (value === null || value === void 0) return createNone();
	return createSome(value);
}
// src/command/common/common.ts
var import_picocolors = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	let p = process || {}, argv = p.argv || [], env = p.env || {};
	let isColorSupported = !(!!env.NO_COLOR || argv.includes("--no-color")) && (!!env.FORCE_COLOR || argv.includes("--color") || p.platform === "win32" || (p.stdout || {}).isTTY && env.TERM !== "dumb" || !!env.CI);
	let formatter = (open, close, replace = open) => (input) => {
		let string = "" + input, index = string.indexOf(close, open.length);
		return ~index ? open + replaceClose(string, close, replace, index) + close : open + string + close;
	};
	let replaceClose = (string, close, replace, index) => {
		let result = "", cursor = 0;
		do {
			result += string.substring(cursor, index) + replace;
			cursor = index + close.length;
			index = string.indexOf(close, cursor);
		} while (~index);
		return result + string.substring(cursor);
	};
	let createColors = (enabled = isColorSupported) => {
		let f = enabled ? formatter : () => String;
		return {
			isColorSupported: enabled,
			reset: f("\x1B[0m", "\x1B[0m"),
			bold: f("\x1B[1m", "\x1B[22m", "\x1B[22m\x1B[1m"),
			dim: f("\x1B[2m", "\x1B[22m", "\x1B[22m\x1B[2m"),
			italic: f("\x1B[3m", "\x1B[23m"),
			underline: f("\x1B[4m", "\x1B[24m"),
			inverse: f("\x1B[7m", "\x1B[27m"),
			hidden: f("\x1B[8m", "\x1B[28m"),
			strikethrough: f("\x1B[9m", "\x1B[29m"),
			black: f("\x1B[30m", "\x1B[39m"),
			red: f("\x1B[31m", "\x1B[39m"),
			green: f("\x1B[32m", "\x1B[39m"),
			yellow: f("\x1B[33m", "\x1B[39m"),
			blue: f("\x1B[34m", "\x1B[39m"),
			magenta: f("\x1B[35m", "\x1B[39m"),
			cyan: f("\x1B[36m", "\x1B[39m"),
			white: f("\x1B[37m", "\x1B[39m"),
			gray: f("\x1B[90m", "\x1B[39m"),
			bgBlack: f("\x1B[40m", "\x1B[49m"),
			bgRed: f("\x1B[41m", "\x1B[49m"),
			bgGreen: f("\x1B[42m", "\x1B[49m"),
			bgYellow: f("\x1B[43m", "\x1B[49m"),
			bgBlue: f("\x1B[44m", "\x1B[49m"),
			bgMagenta: f("\x1B[45m", "\x1B[49m"),
			bgCyan: f("\x1B[46m", "\x1B[49m"),
			bgWhite: f("\x1B[47m", "\x1B[49m"),
			blackBright: f("\x1B[90m", "\x1B[39m"),
			redBright: f("\x1B[91m", "\x1B[39m"),
			greenBright: f("\x1B[92m", "\x1B[39m"),
			yellowBright: f("\x1B[93m", "\x1B[39m"),
			blueBright: f("\x1B[94m", "\x1B[39m"),
			magentaBright: f("\x1B[95m", "\x1B[39m"),
			cyanBright: f("\x1B[96m", "\x1B[39m"),
			whiteBright: f("\x1B[97m", "\x1B[39m"),
			bgBlackBright: f("\x1B[100m", "\x1B[49m"),
			bgRedBright: f("\x1B[101m", "\x1B[49m"),
			bgGreenBright: f("\x1B[102m", "\x1B[49m"),
			bgYellowBright: f("\x1B[103m", "\x1B[49m"),
			bgBlueBright: f("\x1B[104m", "\x1B[49m"),
			bgMagentaBright: f("\x1B[105m", "\x1B[49m"),
			bgCyanBright: f("\x1B[106m", "\x1B[49m"),
			bgWhiteBright: f("\x1B[107m", "\x1B[49m")
		};
	};
	module.exports = createColors();
	module.exports.createColors = createColors;
})))();
/**
* Converts a local prompt option into the shape expected by Clack.
*/
function toClackOption(option) {
	return option.hint ? {
		label: option.title,
		value: option.value,
		hint: option.hint
	} : {
		label: option.title,
		value: option.value
	};
}
/**
* Prompts for a single-line text value.
*/
async function textPrompts({ message, placeholder, cancelMessage = "Selection canceled.", errorMessage = "Failed to select an option" }) {
	const result = await checkPromiseReturn({
		fn: async () => await text({
			message,
			placeholder
		}),
		err: (e) => createErr(createPromptError(errorMessage, e))
	});
	if (isErr(result)) return result;
	if (isCancel(result.value)) {
		cancel(cancelMessage);
		process.exit(0);
	}
	return createOk(result.value);
}
/**
* Prompts for a whole number and returns it as an optional numeric value.
*/
async function numberPrompts({ message, placeholder, required = true, cancelMessage = "Selection canceled.", errorMessage = "Failed to enter a number", min, max }) {
	const result = await checkPromiseReturn({
		fn: async () => await text({
			message,
			placeholder,
			validate: (value) => {
				if (value === void 0) return required ? "This field is required" : void 0;
				const trimmed = value.trim();
				if (trimmed.length === 0) return required ? "This field is required" : void 0;
				const parsedValue = Number(trimmed);
				if (!Number.isInteger(parsedValue)) return "Enter a whole number";
				if (min !== void 0 && parsedValue < min) return `Please enter a number greater than or equal to ${min}`;
				if (max !== void 0 && parsedValue > max) return `Please enter a number less than or equal to ${max}`;
				return Number.isInteger(parsedValue) ? void 0 : "Enter a whole number";
			}
		}),
		err: (e) => createErr(createPromptError(errorMessage, e))
	});
	if (isErr(result)) return result;
	if (isCancel(result.value)) {
		cancel(cancelMessage);
		process.exit(0);
	}
	const trimmed = result.value.trim();
	if (trimmed.length === 0) return createOk(createNone());
	const parsedValue = Number.parseInt(trimmed, 10);
	if (Number.isNaN(parsedValue)) return createErr(/* @__PURE__ */ new Error("Failed to parse the input as a whole number"));
	return createOk(createSome(parsedValue));
}
/**
* Prompts for multi-line text input.
*/
async function multilineTextPrompts({ message, initialValue, placeholder, cancelMessage = "Selection canceled.", errorMessage = "Failed to select an option" }) {
	log.message(`${(0, import_picocolors.bold)("To send, press the Tab key and then press Enter.")}\n`);
	const result = await checkPromiseReturn({
		fn: async () => await multiline({
			message,
			initialValue,
			placeholder,
			showSubmit: true
		}),
		err: (e) => createErr(createPromptError(errorMessage, e))
	});
	if (isErr(result)) return result;
	if (isCancel(result.value)) {
		cancel(cancelMessage);
		process.exit(0);
	}
	return createOk(result.value);
}
/**
* Prompts the user to choose one option from a list.
*/
async function selectPrompts({ message, options, cancelMessage = "Selection canceled.", errorMessage = "Failed to select an option" }) {
	const initialValue = options.find((option) => option.selected)?.value;
	const result = await checkPromiseReturn({
		fn: async () => await select({
			message,
			initialValue,
			options: options.map((option) => toClackOption(option))
		}),
		err: (e) => createErr(createPromptError(errorMessage, e))
	});
	if (isErr(result)) return result;
	if (isCancel(result.value)) {
		cancel(cancelMessage);
		process.exit(0);
	}
	return createOk(result.value);
}
/**
* Prompts the user to choose multiple options from a list.
*/
async function multiselectPrompts({ message, options, required, cancelMessage = "Selection canceled.", errorMessage = "Failed to select options" }) {
	const initialValues = options.filter((option) => option.selected).map((option) => option.value);
	const result = await checkPromiseReturn({
		fn: async () => await multiselect({
			message,
			required,
			initialValues,
			options: options.map((option) => toClackOption(option))
		}),
		err: (e) => createErr(createPromptError(errorMessage, e))
	});
	if (isErr(result)) return result;
	if (isCancel(result.value)) {
		cancel(cancelMessage);
		process.exit(0);
	}
	return createOk(result.value);
}
/**
* Prompts the user to choose multiple options from a searchable list.
*/
async function autocompleteMultiselectPrompts({ message, options, required, placeholder = "Type to search...", cancelMessage = "Selection canceled.", errorMessage = "Failed to select options" }) {
	const initialValues = options.filter((option) => option.selected).map((option) => option.value);
	const result = await checkPromiseReturn({
		fn: async () => await autocompleteMultiselect({
			message,
			required,
			placeholder,
			initialValues,
			options: options.map((option) => toClackOption(option))
		}),
		err: (e) => createErr(createPromptError(errorMessage, e))
	});
	if (isErr(result)) return result;
	if (isCancel(result.value)) {
		cancel(cancelMessage);
		process.exit(0);
	}
	return createOk(result.value);
}
/**
* Prompts the user for a yes or no confirmation.
*/
async function confirmPrompts({ message, initialValue = true, cancelMessage = "Selection canceled.", errorMessage = "Failed to confirm" }) {
	const result = await checkPromiseReturn({
		fn: async () => await confirm({
			message,
			initialValue
		}),
		err: (e) => createErr(createPromptError(errorMessage, e))
	});
	if (isErr(result)) return result;
	if (isCancel(result.value)) {
		cancel(cancelMessage);
		process.exit(0);
	}
	return createOk(result.value);
}
// src/command/init/init.ts
const issueTemplateTypeChoices = [{
	title: "Bug report",
	value: "bug_report",
	selected: true
}, {
	title: "Feature request",
	value: "feature_request",
	selected: true
}];
const languageChoices = [{
	title: "English",
	value: "en",
	selected: true
}, {
	title: "Japanese",
	value: "ja",
	selected: false
}];
async function selectIssueTemplateTypes() {
	return await multiselectPrompts({
		message: "Select issue template types",
		options: issueTemplateTypeChoices,
		cancelMessage: "No template types selected. Canceled.",
		errorMessage: "Failed to select issue template types"
	});
}
async function selectLanguages() {
	return await multiselectPrompts({
		message: "Select template languages",
		options: languageChoices,
		cancelMessage: "No languages selected. Canceled.",
		errorMessage: "Failed to select template languages"
	});
}
async function confirmInit() {
	const response = await checkPromiseReturn({
		fn: async () => await confirm({ message: `This will create issue templates in .github/ISSUE_TEMPLATE. Do you want to continue?` }),
		err: (e) => createErr(createPromptError("Failed to get user confirmation", e))
	});
	if (isErr(response)) return response;
	if (isCancel(response.value)) {
		cancel("Initialization canceled.");
		process.exit(0);
	}
	return createOk(response.value);
}
async function confirmCreateTemplates() {
	const response = await checkPromiseReturn({
		fn: async () => await confirm({ message: `Do you want to create issue templates in .github/ISSUE_TEMPLATE?` }),
		err: (e) => createErr(createPromptError("Failed to get user confirmation", e))
	});
	if (isErr(response)) return response;
	if (isCancel(response.value)) {
		cancel("Initialization canceled.");
		process.exit(0);
	}
	return createOk(response.value);
}
// src/action/init/init.ts
async function initAction() {
	const ghIssueDir = join(process.cwd(), ".gh-issue");
	const ghIssueReadmePath = join(ghIssueDir, "README.md");
	const spin = spinner();
	if (existsSync(ghIssueDir)) {
		cancel(".gh-issue already exists. Initialization has already been completed.");
		process.exit(0);
	}
	const shouldCreateTemplates = await confirmCreateTemplates();
	if (isErr(shouldCreateTemplates)) {
		log.error(`Error: ${shouldCreateTemplates.err.message}`);
		process.exit(1);
	}
	if (!shouldCreateTemplates.value) {
		await mkdir(ghIssueDir, { recursive: true });
		if (!existsSync(ghIssueReadmePath)) await writeFile(ghIssueReadmePath, `# gh-issue-kit\n\nThis directory is managed by gh-issue-kit.`);
		outro("All done!");
		process.exit(0);
	}
	const typeResult = await selectIssueTemplateTypes();
	if (isErr(typeResult)) {
		log.error(`Error: ${typeResult.err.message}`);
		process.exit(1);
	}
	if (typeResult.value.length === 0) {
		cancel(`No template types selected. Canceled.`);
		process.exit(0);
	}
	const langResult = await selectLanguages();
	if (isErr(langResult)) {
		log.error(`Error: ${langResult.err.message}`);
		process.exit(1);
	}
	if (langResult.value.length === 0) {
		cancel(`No languages selected. Canceled.`);
		process.exit(0);
	}
	const isComfirmed = await confirmInit();
	if (isErr(isComfirmed)) {
		log.error(`Error: ${isComfirmed.err.message}`);
		process.exit(1);
	}
	if (!isComfirmed.value) {
		cancel("Canceled.");
		process.exit(0);
	}
	const templates = [];
	for (const lang of langResult.value) for (const type of typeResult.value) templates.push({
		lang,
		file: `${type}_${lang}.yml`
	});
	const githubDir = join(process.cwd(), ".github");
	const issueTemplateDir = join(githubDir, "ISSUE_TEMPLATE");
	const cliDir = dirname(fileURLToPath(import.meta.url));
	const templateRoot = join(cliDir, "template");
	await mkdir(githubDir, { recursive: true });
	await mkdir(issueTemplateDir, { recursive: true });
	spin.start("Creating issue templates...");
	for (const template of templates) {
		const templatePath = join(issueTemplateDir, template.file);
		if (existsSync(templatePath)) {
			spin.error(`Already exists ${templatePath}. Skipped.`);
			continue;
		}
		const templateDir = join(templateRoot, template.lang);
		spin.message(`Creating ${template.file}...`);
		const res = await copy(template.file, issueTemplateDir, {
			parents: false,
			cwd: templateDir
		});
		if (isErr(res)) {
			spin.error(`Error: ${res.err.message}`);
			process.exit(1);
		}
		spin.message(`Created ${templatePath}\n`);
	}
	spin.stop();
	await mkdir(ghIssueDir, { recursive: true });
	if (!existsSync(ghIssueReadmePath)) await writeFile(ghIssueReadmePath, `# gh-issue-kit\n\nThis directory is managed by gh-issue-kit.`);
	outro("All done!");
}
// src/helper/find-template/find-template.ts
function findTemplates() {
	const githubDir = join$1(process.cwd(), ".github", "ISSUE_TEMPLATE");
	if (!existsSync(githubDir)) return createErr(/* @__PURE__ */ new Error(".github/ISSUE_TEMPLATE directory does not exist"));
	const templates = readdirSync(githubDir, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name);
	if (templates.length === 0) return createErr(/* @__PURE__ */ new Error("No issue templates found in .github/ISSUE_TEMPLATE"));
	return createOk(templates);
}
// node_modules/.pnpm/js-yaml@5.6.2/node_modules/js-yaml/dist/js-yaml.mjs
/*! js-yaml 5.6.2 https://github.com/nodeca/js-yaml @license MIT */
/**
* Returned by a scalar resolver when the source does not match its tag.
*
* @category Tags
*/
var NOT_RESOLVED = Symbol("NOT_RESOLVED");
/**
* Create a normalized scalar tag definition.
*
* @category Tags
*/
function defineScalarTag(tagName, options) {
	return {
		tagName,
		nodeKind: "scalar",
		implicit: options.implicit ?? false,
		matchByTagPrefix: options.matchByTagPrefix ?? false,
		implicitFirstChars: options.implicitFirstChars ?? null,
		resolve: options.resolve,
		checkPattern: options.checkPattern ?? ((source) => options.resolve(source, false, tagName) !== NOT_RESOLVED),
		identify: options.identify,
		represent: options.represent ?? ((data) => String(data)),
		representTagName: options.representTagName ?? (() => tagName)
	};
}
/**
* Create a normalized sequence tag definition.
*
* @category Tags
*/
function defineSequenceTag(tagName, options) {
	const carrierIsResult = options.finalize === void 0;
	return {
		tagName,
		nodeKind: "sequence",
		implicit: false,
		matchByTagPrefix: options.matchByTagPrefix ?? false,
		create: options.create,
		addItem: options.addItem,
		finalize: options.finalize ?? ((carrier) => carrier),
		carrierIsResult,
		identify: options.identify,
		represent: options.represent ?? ((data) => data),
		representTagName: options.representTagName ?? (() => tagName)
	};
}
/**
* Create a normalized mapping tag definition.
*
* @category Tags
*/
function defineMappingTag(tagName, options) {
	const carrierIsResult = options.finalize === void 0;
	return {
		tagName,
		nodeKind: "mapping",
		implicit: false,
		matchByTagPrefix: options.matchByTagPrefix ?? false,
		create: options.create,
		addPair: options.addPair,
		has: options.has,
		keys: options.keys,
		get: options.get,
		finalize: options.finalize ?? ((carrier) => carrier),
		carrierIsResult,
		identify: options.identify,
		represent: options.represent ?? ((data) => data),
		representTagName: options.representTagName ?? (() => tagName)
	};
}
/** @category Tags */
var strTag = defineScalarTag("tag:yaml.org,2002:str", {
	resolve: (source) => source,
	identify: (data) => typeof data === "string"
});
var NULL_VALUES$1 = [
	"",
	"~",
	"null",
	"Null",
	"NULL"
];
/** @category Tags */
var nullCoreTag = defineScalarTag("tag:yaml.org,2002:null", {
	implicit: true,
	implicitFirstChars: [
		"",
		"~",
		"n",
		"N"
	],
	resolve: (source) => {
		if (NULL_VALUES$1.indexOf(source) !== -1) return null;
		return NOT_RESOLVED;
	},
	identify: (object) => object === null,
	represent: () => "null"
});
/** @category Tags */
var nullJsonTag = defineScalarTag("tag:yaml.org,2002:null", {
	implicit: true,
	implicitFirstChars: ["n"],
	resolve: (source, isExplicit) => {
		if (source === "null" || isExplicit && source === "") return null;
		return NOT_RESOLVED;
	},
	identify: (object) => object === null,
	represent: () => "null"
});
var NULL_VALUES = [
	"",
	"~",
	"null",
	"Null",
	"NULL"
];
/** @category Tags */
var nullYaml11Tag = defineScalarTag("tag:yaml.org,2002:null", {
	implicit: true,
	implicitFirstChars: [
		"",
		"~",
		"n",
		"N"
	],
	resolve: (source) => {
		if (NULL_VALUES.indexOf(source) !== -1) return null;
		return NOT_RESOLVED;
	},
	identify: (object) => object === null,
	represent: () => "null"
});
var TRUE_VALUES$2 = [
	"true",
	"True",
	"TRUE"
];
var FALSE_VALUES$2 = [
	"false",
	"False",
	"FALSE"
];
/** @category Tags */
var boolCoreTag = defineScalarTag("tag:yaml.org,2002:bool", {
	implicit: true,
	implicitFirstChars: [
		"t",
		"T",
		"f",
		"F"
	],
	resolve: (source) => {
		if (TRUE_VALUES$2.indexOf(source) !== -1) return true;
		if (FALSE_VALUES$2.indexOf(source) !== -1) return false;
		return NOT_RESOLVED;
	},
	identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
	represent: (object) => object ? "true" : "false"
});
var TRUE_VALUES$1 = ["true"];
var FALSE_VALUES$1 = ["false"];
/** @category Tags */
var boolJsonTag = defineScalarTag("tag:yaml.org,2002:bool", {
	implicit: true,
	implicitFirstChars: ["t", "f"],
	resolve: (source) => {
		if (TRUE_VALUES$1.indexOf(source) !== -1) return true;
		if (FALSE_VALUES$1.indexOf(source) !== -1) return false;
		return NOT_RESOLVED;
	},
	identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
	represent: (object) => object ? "true" : "false"
});
var TRUE_VALUES = [
	"true",
	"True",
	"TRUE",
	"y",
	"Y",
	"yes",
	"Yes",
	"YES",
	"on",
	"On",
	"ON"
];
var FALSE_VALUES = [
	"false",
	"False",
	"FALSE",
	"n",
	"N",
	"no",
	"No",
	"NO",
	"off",
	"Off",
	"OFF"
];
/** @category Tags */
var boolYaml11Tag = defineScalarTag("tag:yaml.org,2002:bool", {
	implicit: true,
	implicitFirstChars: [
		"y",
		"Y",
		"n",
		"N",
		"t",
		"T",
		"f",
		"F",
		"o",
		"O"
	],
	resolve: (source) => {
		if (TRUE_VALUES.indexOf(source) !== -1) return true;
		if (FALSE_VALUES.indexOf(source) !== -1) return false;
		return NOT_RESOLVED;
	},
	identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
	represent: (object) => object ? "true" : "false"
});
var YAML_INTEGER_IMPLICIT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
var YAML_INTEGER_EXPLICIT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
function parseYamlInteger$2(source) {
	let value = source;
	let sign = 1;
	if (value[0] === "-" || value[0] === "+") {
		if (value[0] === "-") sign = -1;
		value = value.slice(1);
	}
	if (value.startsWith("0b")) return sign * parseInt(value.slice(2), 2);
	if (value.startsWith("0o")) return sign * parseInt(value.slice(2), 8);
	if (value.startsWith("0x")) return sign * parseInt(value.slice(2), 16);
	return sign * parseInt(value, 10);
}
function checkYamlInteger$2(source) {
	return YAML_INTEGER_IMPLICIT_PATTERN$1.test(source);
}
function resolveYamlInteger$2(source, isExplicit) {
	if (isExplicit) {
		if (!YAML_INTEGER_EXPLICIT_PATTERN$1.test(source)) return NOT_RESOLVED;
	} else if (!checkYamlInteger$2(source)) return NOT_RESOLVED;
	const result = parseYamlInteger$2(source);
	return Number.isFinite(result) ? result : NOT_RESOLVED;
}
/** @category Tags */
var intCoreTag = defineScalarTag("tag:yaml.org,2002:int", {
	implicit: true,
	implicitFirstChars: [
		"-",
		"+",
		..."0123456789"
	],
	resolve: resolveYamlInteger$2,
	checkPattern: checkYamlInteger$2,
	identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
	represent: (object) => object.toString(10)
});
var YAML_INTEGER_IMPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^-?(?:0|[1-9][0-9]*)$");
var YAML_INTEGER_EXPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
function parseYamlInteger$1(source) {
	let value = source;
	let sign = 1;
	if (value[0] === "-" || value[0] === "+") {
		if (value[0] === "-") sign = -1;
		value = value.slice(1);
	}
	if (value.startsWith("0b")) return sign * parseInt(value.slice(2), 2);
	if (value.startsWith("0o")) return sign * parseInt(value.slice(2), 8);
	if (value.startsWith("0x")) return sign * parseInt(value.slice(2), 16);
	return sign * parseInt(value, 10);
}
function checkYamlInteger$1(source) {
	return YAML_INTEGER_IMPLICIT_PATTERN.test(source);
}
function resolveYamlInteger$1(source, isExplicit) {
	if (isExplicit) {
		if (!YAML_INTEGER_EXPLICIT_PATTERN.test(source)) return NOT_RESOLVED;
	} else if (!checkYamlInteger$1(source)) return NOT_RESOLVED;
	const result = parseYamlInteger$1(source);
	return Number.isFinite(result) ? result : NOT_RESOLVED;
}
/** @category Tags */
var intJsonTag = defineScalarTag("tag:yaml.org,2002:int", {
	implicit: true,
	implicitFirstChars: ["-", ..."0123456789"],
	resolve: resolveYamlInteger$1,
	checkPattern: checkYamlInteger$1,
	identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
	represent: (object) => object.toString(10)
});
var YAML_INTEGER_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1_]+|[-+]?0[0-7_]+|[-+]?0x[0-9a-fA-F_]+|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+|[-+]?(?:0|[1-9][0-9_]*))$");
function parseYamlInteger(source) {
	let value = source.replace(/_/g, "");
	let sign = 1;
	if (value[0] === "-" || value[0] === "+") {
		if (value[0] === "-") sign = -1;
		value = value.slice(1);
	}
	if (value.startsWith("0b")) return sign * parseInt(value.slice(2), 2);
	if (value.startsWith("0x")) return sign * parseInt(value.slice(2), 16);
	if (value.includes(":")) {
		let result = 0;
		for (const part of value.split(":")) result = result * 60 + Number(part);
		return sign * result;
	}
	if (value !== "0" && value[0] === "0") return sign * parseInt(value, 8);
	return sign * parseInt(value, 10);
}
function checkYamlInteger(source) {
	return YAML_INTEGER_PATTERN.test(source);
}
function resolveYamlInteger(source) {
	if (!checkYamlInteger(source)) return NOT_RESOLVED;
	const result = parseYamlInteger(source);
	return Number.isFinite(result) ? result : NOT_RESOLVED;
}
/** @category Tags */
var intYaml11Tag = defineScalarTag("tag:yaml.org,2002:int", {
	implicit: true,
	implicitFirstChars: [
		"-",
		"+",
		..."0123456789"
	],
	resolve: resolveYamlInteger,
	checkPattern: checkYamlInteger,
	identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
	represent: (object) => object.toString(10)
});
var YAML_FLOAT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
var YAML_FLOAT_SPECIAL_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function checkYamlFloat$2(source) {
	return YAML_FLOAT_PATTERN$1.test(source);
}
function resolveYamlFloat$2(source) {
	if (!checkYamlFloat$2(source)) return NOT_RESOLVED;
	let value = source.toLowerCase();
	const sign = value[0] === "-" ? -1 : 1;
	if ("+-".includes(value[0])) value = value.slice(1);
	if (value === ".inf") return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
	if (value === ".nan") return NaN;
	const result = sign * parseFloat(value);
	if (Number.isFinite(result) || YAML_FLOAT_SPECIAL_PATTERN$1.test(source)) return result;
	return NOT_RESOLVED;
}
function representYamlFloat$2(object) {
	if (isNaN(object)) return ".nan";
	if (object === Number.POSITIVE_INFINITY) return ".inf";
	if (object === Number.NEGATIVE_INFINITY) return "-.inf";
	if (Object.is(object, -0)) return "-0.0";
	const result = object.toString(10);
	return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
/** @category Tags */
var floatCoreTag = defineScalarTag("tag:yaml.org,2002:float", {
	implicit: true,
	implicitFirstChars: [
		"-",
		"+",
		".",
		..."0123456789"
	],
	resolve: resolveYamlFloat$2,
	checkPattern: checkYamlFloat$2,
	identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
	represent: representYamlFloat$2
});
var YAML_FLOAT_IMPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^-?(?:0|[1-9][0-9]*)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$");
var YAML_FLOAT_EXPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function checkYamlFloat$1(source) {
	return YAML_FLOAT_IMPLICIT_PATTERN.test(source);
}
function resolveYamlFloat$1(source, isExplicit) {
	if (isExplicit) {
		if (!YAML_FLOAT_EXPLICIT_PATTERN.test(source)) return NOT_RESOLVED;
		let value = source.toLowerCase();
		const sign = value[0] === "-" ? -1 : 1;
		if ("+-".includes(value[0])) value = value.slice(1);
		if (value === ".inf") return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
		if (value === ".nan") return NaN;
		const result = sign * parseFloat(value);
		return Number.isFinite(result) ? result : NOT_RESOLVED;
	}
	if (!checkYamlFloat$1(source)) return NOT_RESOLVED;
	const result = Number(source);
	if (Number.isFinite(result)) return result;
	return NOT_RESOLVED;
}
function representYamlFloat$1(object) {
	if (isNaN(object)) return ".nan";
	if (object === Number.POSITIVE_INFINITY) return ".inf";
	if (object === Number.NEGATIVE_INFINITY) return "-.inf";
	if (Object.is(object, -0)) return "-0.0";
	const result = object.toString(10);
	return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
/** @category Tags */
var floatJsonTag = defineScalarTag("tag:yaml.org,2002:float", {
	implicit: true,
	implicitFirstChars: ["-", ..."0123456789"],
	resolve: resolveYamlFloat$1,
	checkPattern: checkYamlFloat$1,
	identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
	represent: representYamlFloat$1
});
var YAML_FLOAT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?(?:(?:[0-9][0-9_]*)?\\.[0-9_]*)(?:[eE][-+][0-9]+)?|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\\.[0-9_]*|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
var YAML_FLOAT_SPECIAL_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function checkYamlFloat(source) {
	return YAML_FLOAT_PATTERN.test(source);
}
function resolveYamlFloat(source) {
	if (!checkYamlFloat(source)) return NOT_RESOLVED;
	let value = source.toLowerCase().replace(/_/g, "");
	const sign = value[0] === "-" ? -1 : 1;
	if ("+-".includes(value[0])) value = value.slice(1);
	if (value === ".inf") return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
	if (value === ".nan") return NaN;
	let result = 0;
	if (value.includes(":")) {
		for (const part of value.split(":")) result = result * 60 + Number(part);
		result *= sign;
	} else result = sign * parseFloat(value);
	if (Number.isFinite(result) || YAML_FLOAT_SPECIAL_PATTERN.test(source)) return result;
	return NOT_RESOLVED;
}
function representYamlFloat(object) {
	if (isNaN(object)) return ".nan";
	if (object === Number.POSITIVE_INFINITY) return ".inf";
	if (object === Number.NEGATIVE_INFINITY) return "-.inf";
	if (Object.is(object, -0)) return "-0.0";
	const result = object.toString(10);
	return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
/** @category Tags */
var floatYaml11Tag = defineScalarTag("tag:yaml.org,2002:float", {
	implicit: true,
	implicitFirstChars: [
		"-",
		"+",
		".",
		..."0123456789"
	],
	resolve: resolveYamlFloat,
	checkPattern: checkYamlFloat,
	identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
	represent: representYamlFloat
});
/**
* Enables merge keys in {@link CORE_SCHEMA} when added with
* {@link Schema.withTags}.
*
* @category Tags
*/
var mergeTag = defineScalarTag("tag:yaml.org,2002:merge", {
	implicit: true,
	implicitFirstChars: ["<"],
	resolve: (source, isExplicit) => {
		if (source === "<<" || isExplicit && source === "") return "<<";
		return NOT_RESOLVED;
	},
	identify: () => false
});
var BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;
function resolveYamlBinary(source) {
	const input = source.replace(/\s/g, "");
	if (input.length % 4 !== 0 || !BASE64_PATTERN.test(input)) return NOT_RESOLVED;
	const binary = atob(input);
	const result = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index++) result[index] = binary.charCodeAt(index);
	return result;
}
function representYamlBinary(object) {
	let binary = "";
	for (let index = 0; index < object.length; index++) binary += String.fromCharCode(object[index]);
	return btoa(binary);
}
/**
* The `!!binary` tag, represented as a `Uint8Array`.
*
* @category Tags
*/
var binaryTag = defineScalarTag("tag:yaml.org,2002:binary", {
	resolve: resolveYamlBinary,
	identify: (object) => Object.prototype.toString.call(object) === "[object Uint8Array]",
	represent: representYamlBinary
});
var YAML_DATE_REGEXP = /* @__PURE__ */ new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$");
var YAML_TIMESTAMP_REGEXP = /* @__PURE__ */ new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$");
function makeUtcDate(year, month, day, hour = 0, minute = 0, second = 0, fraction = 0) {
	const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
	date.setUTCFullYear(year, month, day);
	return date;
}
function checkYamlTimestamp(source) {
	return YAML_DATE_REGEXP.test(source) || YAML_TIMESTAMP_REGEXP.test(source);
}
function resolveYamlTimestamp(source) {
	let match = YAML_DATE_REGEXP.exec(source);
	if (match === null) match = YAML_TIMESTAMP_REGEXP.exec(source);
	if (match === null) return NOT_RESOLVED;
	const year = +match[1];
	const month = +match[2] - 1;
	const day = +match[3];
	if (!match[4]) {
		const date = makeUtcDate(year, month, day);
		if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) return NOT_RESOLVED;
		return date;
	}
	const hour = +match[4];
	const minute = +match[5];
	const second = +match[6];
	let fraction = 0;
	if (hour > 23 || minute > 59 || second > 59) return NOT_RESOLVED;
	if (match[7]) {
		let value = match[7].slice(0, 3);
		while (value.length < 3) value += "0";
		fraction = +value;
	}
	const date = makeUtcDate(year, month, day, hour, minute, second, fraction);
	if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) return NOT_RESOLVED;
	if (match[9]) {
		const offsetHour = +match[10];
		const offsetMinute = +(match[11] || 0);
		if (offsetHour > 23 || offsetMinute > 59) return NOT_RESOLVED;
		const offset = (offsetHour * 60 + offsetMinute) * 6e4;
		date.setTime(date.getTime() - (match[9] === "-" ? -offset : offset));
	}
	return date;
}
/**
* The YAML 1.1 `!!timestamp` tag, represented as a JavaScript `Date`.
*
* @category Tags
*/
var timestampTag = defineScalarTag("tag:yaml.org,2002:timestamp", {
	implicit: true,
	implicitFirstChars: [..."0123456789"],
	resolve: resolveYamlTimestamp,
	checkPattern: checkYamlTimestamp,
	identify: (object) => {
		if (!(object instanceof Date)) return false;
		const year = object.getUTCFullYear();
		return year >= 0 && year <= 9999;
	},
	represent: (object) => object.toISOString()
});
/** @category Tags */
var seqTag = defineSequenceTag("tag:yaml.org,2002:seq", {
	create: () => [],
	addItem: (container, item) => {
		container.push(item);
	},
	identify: Array.isArray
});
function isPlainObject(data) {
	if (data === null || typeof data !== "object" || Array.isArray(data)) return false;
	const prototype = Object.getPrototypeOf(data);
	return prototype === null || prototype === Object.prototype;
}
function pick(object, keys) {
	const result = {};
	for (const key of keys) if (object[key] !== void 0) result[key] = object[key];
	return result;
}
/**
* Provided only for YAML 1.1 compatibility and supported by the loader only.
* JavaScript has no dedicated class to represent this type, so it cannot be
* identified and dumped.
*
* ```yaml
* !!omap
*   - one: 1
*   - two: 2
* ```
*
* is loaded as
*
* ```javascript
* [
*   { one: 1 },
*   { two: 2 }
* ]
* ```
*
* @category Tags
*/
var omapTag = defineSequenceTag("tag:yaml.org,2002:omap", {
	create: () => ({
		list: [],
		seen: /* @__PURE__ */ new Set()
	}),
	addItem: (carrier, item) => {
		let key;
		if (item instanceof Map) {
			if (item.size !== 1) return "cannot resolve an ordered map item";
			key = item.keys().next().value;
		} else if (isPlainObject(item)) {
			const itemKeys = Object.keys(item);
			if (itemKeys.length !== 1) return "cannot resolve an ordered map item";
			key = itemKeys[0];
		} else return "cannot resolve an ordered map item";
		if (carrier.seen.has(key)) return "duplicate key in ordered map";
		carrier.seen.add(key);
		carrier.list.push(item);
		return "";
	},
	finalize: (carrier) => carrier.list,
	identify: () => false
});
/**
* Provided only for YAML 1.1 compatibility and supported by the loader only.
* JavaScript has no dedicated class to represent this type, so it cannot be
* identified and dumped.
*
* ```yaml
* !!pairs
*   - one: 1
*   - two: 2
* ```
*
* is loaded as
*
* ```javascript
* [
*   ['one', 1],
*   ['two', 2]
* ]
* ```
*
* @category Tags
*/
var pairsTag = defineSequenceTag("tag:yaml.org,2002:pairs", {
	create: () => [],
	addItem: (container, item) => {
		if (item instanceof Map) {
			if (item.size !== 1) return "cannot resolve a pairs item";
			container.push(item.entries().next().value);
			return "";
		}
		if (Object.prototype.toString.call(item) !== "[object Object]") return "cannot resolve a pairs item";
		const object = item;
		const keys = Object.keys(object);
		if (keys.length !== 1) return "cannot resolve a pairs item";
		container.push([keys[0], object[keys[0]]]);
		return "";
	},
	identify: () => false
});
/**
* This is the default mapping implementation. It uses `{}` objects and has only
* partial functionality due to language limitations. This choice was made
* because users expect to get JavaScript objects, and it was left unchanged to
* avoid too many breaking changes in the v5 release.
*
* Side effects:
*
* - `Object.hasOwn()` checks or `for...of` loops are required for safe use (to
*   avoid falling through to prototypes).
* - Only scalar string keys are supported properly.
* - Other scalar keys, such as `null` and numbers, are converted to strings.
*   This is historical behaviour, and it can cause side effects such as
*   problems with `!!merge`.
*
* Note that non-string scalar keys may be deprecated in future versions.
*
* Ideally, use {@link realMapTag} instead.
*
* @category Tags
*/
var mapTag = defineMappingTag("tag:yaml.org,2002:map", {
	create: () => ({}),
	identify: isPlainObject,
	represent: (o) => {
		const map = /* @__PURE__ */ new Map();
		for (const key of Object.keys(o)) map.set(key, o[key]);
		return map;
	},
	addPair: (container, key, value) => {
		if (key !== null && typeof key === "object") return "object-based map does not support complex keys";
		const normalizedKey = String(key);
		if (normalizedKey === "__proto__") Object.defineProperty(container, normalizedKey, {
			value,
			enumerable: true,
			configurable: true,
			writable: true
		});
		else container[normalizedKey] = value;
		return "";
	},
	has: (container, key) => {
		if (key !== null && typeof key === "object") return false;
		return Object.prototype.hasOwnProperty.call(container, String(key));
	},
	keys: (container) => Object.keys(container),
	get: (container, key) => {
		const normalizedKey = String(key);
		if (!Object.prototype.hasOwnProperty.call(container, normalizedKey)) return null;
		return container[normalizedKey];
	}
});
/**
* The YAML 1.1 `!!set` tag, represented as a JavaScript `Set`.
*
* @category Tags
*/
var setTag = defineMappingTag("tag:yaml.org,2002:set", {
	create: () => /* @__PURE__ */ new Set(),
	identify: (data) => data instanceof Set,
	represent: (data) => {
		const map = /* @__PURE__ */ new Map();
		for (const key of data) map.set(key, null);
		return map;
	},
	addPair: (container, key, value) => {
		if (value !== null) return "cannot resolve a set item";
		container.add(key);
		return "";
	},
	has: (container, key) => container.has(key),
	keys: (container) => container.keys(),
	get: () => null
});
function createTagDefinitionMap() {
	return {
		scalar: Object.create(null),
		sequence: Object.create(null),
		mapping: Object.create(null)
	};
}
function createTagDefinitionListMap() {
	return {
		scalar: [],
		sequence: [],
		mapping: []
	};
}
function compileTags(tags) {
	const result = [];
	for (const tag of tags) {
		let index = result.length;
		for (let previousIndex = 0; previousIndex < result.length; previousIndex++) {
			const previous = result[previousIndex];
			if (previous.nodeKind === tag.nodeKind && previous.tagName === tag.tagName && previous.matchByTagPrefix === tag.matchByTagPrefix) {
				index = previousIndex;
				break;
			}
		}
		result[index] = tag;
	}
	return result;
}
/**
* Controls tag resolution when loading and type selection when dumping.
*
* @category Schemas
*/
var Schema = class Schema {
	tags;
	/** @internal */
	implicitScalarTags;
	/**
	* Dispatch implicit scalar resolvers by `source.charAt(0)`. Each bucket holds
	* the resolvers that may match that key, in schema order; a key absent from
	* the map uses
	* {@link Schema.implicitScalarAnyFirstChar}
	* (resolvers that declared no first-char constraint, so they apply to any
	* first character).
	*/
	implicitScalarByFirstChar;
	implicitScalarAnyFirstChar;
	/**
	* The default scalar tag (`!!str`), resolved once so the composer's fallback
	* for unresolved plain scalars avoids a keyed lookup per scalar.
	*
	* @internal
	*/
	defaultScalarTag;
	/**
	* The default container tags (`!!seq` / `!!map`), used by the dumper: when a
	* value is identified by its default tag, the tag is implicit and not
	* printed. Undefined if the schema does not define them (then such values
	* can't be dumped).
	*
	* @internal
	*/
	defaultSequenceTag;
	/** @internal */
	defaultMappingTag;
	exact;
	prefix;
	constructor(tags) {
		const compiledTags = compileTags(tags);
		const implicitScalarTags = [];
		const exact = createTagDefinitionMap();
		const prefix = createTagDefinitionListMap();
		for (const tag of compiledTags) {
			if (tag.nodeKind === "scalar" && tag.implicit) {
				if (tag.matchByTagPrefix) throw new Error("Implicit scalar tags cannot match by tag prefix");
				implicitScalarTags.push(tag);
			}
			switch (tag.nodeKind) {
				case "scalar":
					if (tag.matchByTagPrefix) prefix.scalar.push(tag);
					else exact.scalar[tag.tagName] = tag;
					break;
				case "sequence":
					if (tag.matchByTagPrefix) prefix.sequence.push(tag);
					else exact.sequence[tag.tagName] = tag;
					break;
				case "mapping": if (tag.matchByTagPrefix) prefix.mapping.push(tag);
				else exact.mapping[tag.tagName] = tag;
			}
		}
		const implicitScalarAnyFirstChar = implicitScalarTags.filter((tag) => tag.implicitFirstChars === null);
		const keys = /* @__PURE__ */ new Set();
		for (const tag of implicitScalarTags) if (tag.implicitFirstChars !== null) for (const key of tag.implicitFirstChars) keys.add(key);
		const implicitScalarByFirstChar = /* @__PURE__ */ new Map();
		for (const key of keys) implicitScalarByFirstChar.set(key, implicitScalarTags.filter((tag) => tag.implicitFirstChars === null || tag.implicitFirstChars.indexOf(key) !== -1));
		const defaultScalarTag = exact.scalar["tag:yaml.org,2002:str"];
		if (!defaultScalarTag) throw new Error("schema does not define the default scalar tag (tag:yaml.org,2002:str)");
		this.tags = compiledTags;
		this.implicitScalarTags = implicitScalarTags;
		this.implicitScalarByFirstChar = implicitScalarByFirstChar;
		this.implicitScalarAnyFirstChar = implicitScalarAnyFirstChar;
		this.defaultScalarTag = defaultScalarTag;
		this.defaultSequenceTag = exact.sequence["tag:yaml.org,2002:seq"];
		this.defaultMappingTag = exact.mapping["tag:yaml.org,2002:map"];
		this.exact = exact;
		this.prefix = prefix;
	}
	/** @internal */
	lookupScalarTag(tagName) {
		const exactTag = this.exact.scalar[tagName];
		if (exactTag) return exactTag;
		for (const tag of this.prefix.scalar) if (tagName.startsWith(tag.tagName)) return tag;
	}
	/** @internal */
	lookupSequenceTag(tagName) {
		const exactTag = this.exact.sequence[tagName];
		if (exactTag) return exactTag;
		for (const tag of this.prefix.sequence) if (tagName.startsWith(tag.tagName)) return tag;
	}
	/** @internal */
	lookupMappingTag(tagName) {
		const exactTag = this.exact.mapping[tagName];
		if (exactTag) return exactTag;
		for (const tag of this.prefix.mapping) if (tagName.startsWith(tag.tagName)) return tag;
	}
	/** @internal */
	resolveImplicitScalarTag(source) {
		const candidates = this.implicitScalarByFirstChar.get(source.charAt(0)) ?? this.implicitScalarAnyFirstChar;
		for (const tag of candidates) {
			const value = tag.resolve(source, false, tag.tagName);
			if (value !== NOT_RESOLVED) return {
				value,
				tag
			};
		}
		const tag = this.defaultScalarTag;
		return {
			value: tag.resolve(source, false, tag.tagName),
			tag
		};
	}
	/** @internal */
	checkImplicitScalarTag(source) {
		const candidates = this.implicitScalarByFirstChar.get(source.charAt(0)) ?? this.implicitScalarAnyFirstChar;
		for (const tag of candidates) if (tag.checkPattern(source)) return tag;
		return this.defaultScalarTag;
	}
	/**
	* Creates a new schema with the specified tags added. If a tag already
	* exists, it is replaced by the specified tag.
	*
	* @example
	*
	* ```javascript
	* import { CORE_SCHEMA, mergeTag, realMapTag } from 'js-yaml'
	*
	* const schema = CORE_SCHEMA.withTags(mergeTag, realMapTag)
	* ```
	*/
	withTags(...tags) {
		let flatTags = [];
		for (const tag of tags) flatTags = flatTags.concat(tag);
		return new Schema([...this.tags, ...flatTags]);
	}
};
/**
* The YAML 1.2 Failsafe Schema: strings, sequences, and mappings.
*
* @category Schemas
*/
var FAILSAFE_SCHEMA = new Schema([
	strTag,
	seqTag,
	mapTag
]);
new Schema([
	...FAILSAFE_SCHEMA.tags,
	nullJsonTag,
	boolJsonTag,
	intJsonTag,
	floatJsonTag
]);
/**
* The default schema for the loaders. Note, {@link CORE_SCHEMA} comes
* without the `!!merge` tag. You can easily enable it if needed.
*
* @example
* Enable {@link mergeTag}:
*
* ```javascript
* import { load, CORE_SCHEMA, mergeTag } from 'js-yaml'
*
* try {
*   load(data, { schema: CORE_SCHEMA.withTags(mergeTag) })
* } catch (e) {
*   console.error(e)
* }
* ```
*
* @category Schemas
*/
var CORE_SCHEMA = new Schema([
	...FAILSAFE_SCHEMA.tags,
	nullCoreTag,
	boolCoreTag,
	intCoreTag,
	floatCoreTag
]);
/**
* The dumper schema for maximum compatibility. It combines all supported type
* variants from YAML 1.1 and YAML 1.2 so strings matching any of them are
* quoted. This makes the generated YAML more compatible with other parsers.
*
* The schema is based on YAML 1.1, but extends `!!int` and `!!float` patterns
* with Core Schema forms, since Core Schema supports some forms that YAML 1.1
* does not.
*
* @category Schemas
*/
var DUMP_SCHEMA = new Schema([
	...FAILSAFE_SCHEMA.tags,
	nullYaml11Tag,
	boolYaml11Tag,
	intYaml11Tag,
	floatYaml11Tag,
	timestampTag,
	mergeTag,
	binaryTag,
	omapTag,
	pairsTag,
	setTag
]).withTags({
	...intYaml11Tag,
	checkPattern: (source) => intYaml11Tag.checkPattern(source) || intCoreTag.checkPattern(source)
}, {
	...floatYaml11Tag,
	checkPattern: (source) => floatYaml11Tag.checkPattern(source) || floatCoreTag.checkPattern(source)
});
defineMappingTag("tag:yaml.org,2002:map", {
	create: () => /* @__PURE__ */ new Map(),
	addPair: (container, key, value) => {
		container.set(key, value);
		return "";
	},
	has: (container, key) => container.has(key),
	keys: (container) => container.keys(),
	get: (container, key) => container.get(key),
	identify: (data) => data instanceof Map || isPlainObject(data),
	represent: (data) => {
		if (data instanceof Map) return data;
		const map = /* @__PURE__ */ new Map();
		const obj = data;
		for (const key of Object.keys(obj)) map.set(key, obj[key]);
		return map;
	}
});
var MAX_SEQ_KEY_ITEMS = 20;
var MAX_SEQ_KEY_LENGTH = 256;
function normalizeKey(key) {
	if (Array.isArray(key)) {
		let result = "";
		for (let index = 0; index < key.length; index++) {
			if (index === MAX_SEQ_KEY_ITEMS || result.length === MAX_SEQ_KEY_LENGTH) return result + "...";
			let item = key[index];
			if (Array.isArray(item)) return null;
			if (index > 0) result += ",";
			const remaining = MAX_SEQ_KEY_LENGTH - result.length;
			if (item === null || item === void 0) item = "";
			else if (typeof item === "object") {
				const cls = Object.prototype.toString.call(item);
				if (cls === "[object Object]") item = "[object Object]";
				else if (cls === "[object Uint8Array]") item = "[Binary]";
			}
			const part = String(item);
			if (part.length > remaining) return result + part.slice(0, remaining) + "...";
			result += part;
		}
		return result;
	}
	if (typeof key === "object" && key !== null) {
		const cls = Object.prototype.toString.call(key);
		if (cls === "[object Object]") return "[object Object]";
		if (cls === "[object Uint8Array]") return null;
	}
	return String(key);
}
defineMappingTag("tag:yaml.org,2002:map", {
	create: () => ({}),
	identify: isPlainObject,
	represent: (o) => {
		const map = /* @__PURE__ */ new Map();
		for (const key of Object.keys(o)) map.set(key, o[key]);
		return map;
	},
	addPair: (container, key, value) => {
		const normalizedKey = normalizeKey(key);
		if (normalizedKey === null) return Array.isArray(key) ? "nested arrays are not supported inside keys" : "binary keys are not supported";
		if (normalizedKey === "__proto__") Object.defineProperty(container, normalizedKey, {
			value,
			enumerable: true,
			configurable: true,
			writable: true
		});
		else container[normalizedKey] = value;
		return "";
	},
	has: (container, key) => {
		const normalizedKey = normalizeKey(key);
		return normalizedKey !== null && Object.prototype.hasOwnProperty.call(container, normalizedKey);
	},
	keys: (container) => Object.keys(container),
	get: (container, key) => {
		const normalizedKey = String(key);
		if (!Object.prototype.hasOwnProperty.call(container, normalizedKey)) return null;
		return container[normalizedKey];
	}
});
var DEFAULT_SNIPPET_OPTIONS = {
	maxLength: 79,
	indent: 1,
	linesBefore: 3,
	linesAfter: 2
};
function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
	let head = "";
	let tail = "";
	const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
	if (position - lineStart > maxHalfLength) {
		head = " ... ";
		lineStart = position - maxHalfLength + head.length;
	}
	if (lineEnd - position > maxHalfLength) {
		tail = " ...";
		lineEnd = position + maxHalfLength - tail.length;
	}
	return {
		str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "→") + tail,
		pos: position - lineStart + head.length
	};
}
function padStart(string, max) {
	return " ".repeat(Math.max(max - string.length, 0)) + string;
}
function makeSnippet(mark, options) {
	if (!mark.buffer) return null;
	const opts = {
		...DEFAULT_SNIPPET_OPTIONS,
		...options
	};
	const re = /\r?\n|\r|\0/g;
	const lineStarts = [0];
	const lineEnds = [];
	let match;
	let foundLineNo = -1;
	while (match = re.exec(mark.buffer)) {
		lineEnds.push(match.index);
		lineStarts.push(match.index + match[0].length);
		if (mark.position <= match.index && foundLineNo < 0) foundLineNo = lineStarts.length - 2;
	}
	if (foundLineNo < 0) foundLineNo = lineStarts.length - 1;
	let result = "";
	const lineNoLength = Math.min(mark.line + opts.linesAfter, lineEnds.length).toString().length;
	const maxLineLength = opts.maxLength - (opts.indent + lineNoLength + 3);
	for (let i = 1; i <= opts.linesBefore; i++) {
		if (foundLineNo - i < 0) break;
		const line = getLine(mark.buffer, lineStarts[foundLineNo - i], lineEnds[foundLineNo - i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]), maxLineLength);
		result = `${" ".repeat(opts.indent)}${padStart((mark.line - i + 1).toString(), lineNoLength)} | ${line.str}\n${result}`;
	}
	const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
	result += `${" ".repeat(opts.indent)}${padStart((mark.line + 1).toString(), lineNoLength)} | ${line.str}\n`;
	result += `${"-".repeat(opts.indent + lineNoLength + 3 + line.pos)}^\n`;
	for (let i = 1; i <= opts.linesAfter; i++) {
		if (foundLineNo + i >= lineEnds.length) break;
		const line = getLine(mark.buffer, lineStarts[foundLineNo + i], lineEnds[foundLineNo + i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]), maxLineLength);
		result += `${" ".repeat(opts.indent)}${padStart((mark.line + i + 1).toString(), lineNoLength)} | ${line.str}\n`;
	}
	return result.replace(/\n$/, "");
}
function formatError(exception, compact) {
	let where = "";
	if (!exception.mark) return exception.reason;
	if (exception.mark.name) where += `in "${exception.mark.name}" `;
	where += `(${exception.mark.line + 1}:${exception.mark.column + 1})`;
	if (!compact && exception.mark.snippet) where += `\n\n${exception.mark.snippet}`;
	return `${exception.reason} ${where}`;
}
/**
* A YAML error. Unlike an ordinary `Error`, it adds a source snippet showing
* the location of the problem to the error message, when available.
*
* @category Main
*/
var YAMLException = class YAMLException extends Error {
	reason;
	mark;
	/**
	* Optional `mark` contains source snippet data. Usually, use
	* {@link YAMLException.throwAt} instead of passing it directly.
	*/
	constructor(reason, mark) {
		super();
		this.name = "YAMLException";
		this.reason = reason;
		this.mark = mark;
		this.message = formatError(this, false);
		if (Error.captureStackTrace) Error.captureStackTrace(this, this.constructor);
	}
	/**
	* Returns the formatted error, omitting the source snippet in compact mode.
	*/
	toString(compact) {
		return `${this.name}: ${formatError(this, compact)}`;
	}
	/**
	* Builds a YAMLException with a source snippet and throws it. `source` is
	* the raw input text; `position` is an offset into it.
	*/
	static throwAt(source, position, message, filename = "") {
		let line = 0;
		let lineStart = 0;
		for (let index = 0; index < position; index++) {
			const ch = source.charCodeAt(index);
			if (ch === 10) {
				line++;
				lineStart = index + 1;
			} else if (ch === 13) {
				line++;
				if (source.charCodeAt(index + 1) === 10) index++;
				lineStart = index + 1;
			}
		}
		const mark = {
			name: filename,
			buffer: source,
			position,
			line,
			column: position - lineStart
		};
		mark.snippet = makeSnippet(mark);
		throw new YAMLException(message, mark);
	}
};
/** @category Events */
var EVENT_ID = {
	DOCUMENT: 1,
	SEQUENCE: 2,
	MAPPING: 3,
	SCALAR: 4,
	ALIAS: 5,
	POP: 6
};
/** @category Nodes */
var SCALAR_STYLE = {
	PLAIN: 1,
	SINGLE_QUOTED: 2,
	DOUBLE_QUOTED: 3,
	LITERAL_BLOCK: 4,
	FOLDED_BLOCK: 5
};
/** @category Nodes */
var COLLECTION_STYLE = {
	BLOCK: 1,
	FLOW: 2
};
/** @category Nodes */
var CHOMPING_MODE = {
	CLIP: 1,
	STRIP: 2,
	KEEP: 3
};
var NO_RANGE$3 = -1;
function simpleEscapeSequence(c) {
	switch (c) {
		case 48: return "\0";
		case 97: return "\x07";
		case 98: return "\b";
		case 116: return "	";
		case 9: return "	";
		case 110: return "\n";
		case 118: return "\v";
		case 102: return "\f";
		case 114: return "\r";
		case 101: return "\x1B";
		case 32: return " ";
		case 34: return "\"";
		case 47: return "/";
		case 92: return "\\";
		case 78: return "";
		case 95: return "\xA0";
		case 76: return "\u2028";
		case 80: return "\u2029";
		default: return "";
	}
}
var simpleEscapeCheck = new Array(256);
var simpleEscapeMap = new Array(256);
for (let i = 0; i < 256; i++) {
	simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
	simpleEscapeMap[i] = simpleEscapeSequence(i);
}
function charFromCodepoint(c) {
	if (c <= 65535) return String.fromCharCode(c);
	return String.fromCharCode((c - 65536 >> 10) + 55296, (c - 65536 & 1023) + 56320);
}
function fromHexCode$1(c) {
	if (c >= 48 && c <= 57) return c - 48;
	return (c | 32) - 87;
}
function escapedHexLen$1(c) {
	if (c === 120) return 2;
	if (c === 117) return 4;
	return 8;
}
function skipFoldedBreaks(input, position, end) {
	let breaks = 0;
	while (position < end) {
		const ch = input.charCodeAt(position);
		if (ch === 10) {
			breaks++;
			position++;
		} else if (ch === 13) {
			breaks++;
			position++;
			if (input.charCodeAt(position) === 10) position++;
		} else if (ch === 32 || ch === 9) position++;
		else break;
	}
	return {
		position,
		breaks
	};
}
function foldedBreaks(count) {
	if (count === 1) return " ";
	return "\n".repeat(count - 1);
}
function getPlainValue(input, start, end) {
	let result = "";
	let position = start;
	let captureStart = start;
	let captureEnd = start;
	while (position < end) {
		const ch = input.charCodeAt(position);
		if (ch === 10 || ch === 13) {
			result += input.slice(captureStart, captureEnd);
			const fold = skipFoldedBreaks(input, position, end);
			result += foldedBreaks(fold.breaks);
			position = captureStart = captureEnd = fold.position;
		} else {
			position++;
			if (ch !== 32 && ch !== 9) captureEnd = position;
		}
	}
	return result + input.slice(captureStart, captureEnd);
}
function getSingleQuotedValue(input, start, end) {
	let result = "";
	let position = start;
	let captureStart = start;
	let captureEnd = start;
	while (position < end) {
		const ch = input.charCodeAt(position);
		if (ch === 39) {
			result += input.slice(captureStart, position) + "'";
			position += 2;
			captureStart = captureEnd = position;
		} else if (ch === 10 || ch === 13) {
			result += input.slice(captureStart, captureEnd);
			const fold = skipFoldedBreaks(input, position, end);
			result += foldedBreaks(fold.breaks);
			position = captureStart = captureEnd = fold.position;
		} else {
			position++;
			if (ch !== 32 && ch !== 9) captureEnd = position;
		}
	}
	return result + input.slice(captureStart, end);
}
function getDoubleQuotedValue(input, start, end) {
	let result = "";
	let position = start;
	let captureStart = start;
	let captureEnd = start;
	while (position < end) {
		const ch = input.charCodeAt(position);
		if (ch === 92) {
			result += input.slice(captureStart, position);
			position++;
			const escaped = input.charCodeAt(position);
			if (escaped === 10 || escaped === 13) {
				const fold = skipFoldedBreaks(input, position, end);
				result += "\n".repeat(fold.breaks - 1);
				position = fold.position;
			} else if (escaped < 256 && simpleEscapeCheck[escaped]) {
				result += simpleEscapeMap[escaped];
				position++;
			} else {
				let hexLength = escapedHexLen$1(escaped);
				let hexResult = 0;
				for (; hexLength > 0; hexLength--) {
					position++;
					const digit = fromHexCode$1(input.charCodeAt(position));
					hexResult = (hexResult << 4) + digit;
				}
				result += charFromCodepoint(hexResult);
				position++;
			}
			captureStart = captureEnd = position;
		} else if (ch === 10 || ch === 13) {
			result += input.slice(captureStart, captureEnd);
			const fold = skipFoldedBreaks(input, position, end);
			result += foldedBreaks(fold.breaks);
			position = captureStart = captureEnd = fold.position;
		} else {
			position++;
			if (ch !== 32 && ch !== 9) captureEnd = position;
		}
	}
	return result + input.slice(captureStart, end);
}
function getBlockValue(input, start, end, indent, chomping, folded) {
	const textIndent = indent < 0 ? 0 : indent;
	const region = input.slice(start, end).replace(/\r\n?/g, "\n");
	const lines = region === "" ? [] : (region.endsWith("\n") ? region.slice(0, -1) : region).split("\n");
	let result = "";
	let didReadContent = false;
	let emptyLines = 0;
	let atMoreIndented = false;
	for (const line of lines) {
		let column = 0;
		while (column < textIndent && line.charCodeAt(column) === 32) column++;
		if (indent < 0 || column >= line.length) {
			emptyLines++;
			continue;
		}
		const content = line.slice(textIndent);
		const first = content.charCodeAt(0);
		if (folded) {
			if (first === 32 || first === 9) {
				atMoreIndented = true;
				result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
			} else if (atMoreIndented) {
				atMoreIndented = false;
				result += "\n".repeat(emptyLines + 1);
			} else if (emptyLines === 0) {
				if (didReadContent) result += " ";
			} else result += "\n".repeat(emptyLines);
		} else result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
		result += content;
		didReadContent = true;
		emptyLines = 0;
	}
	if (chomping === CHOMPING_MODE.KEEP) result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
	else if (chomping !== CHOMPING_MODE.STRIP) {
		if (didReadContent) result += "\n";
	}
	return result;
}
/**
* Decodes the scalar referenced by event offsets in `input`.
*
* @category Events
*/
function getScalarValue(input, scalar) {
	if (scalar.valueStart === NO_RANGE$3) return "";
	const { valueStart, valueEnd } = scalar;
	if (scalar.fast) return input.slice(valueStart, valueEnd);
	switch (scalar.style) {
		case SCALAR_STYLE.SINGLE_QUOTED: return getSingleQuotedValue(input, valueStart, valueEnd);
		case SCALAR_STYLE.DOUBLE_QUOTED: return getDoubleQuotedValue(input, valueStart, valueEnd);
		case SCALAR_STYLE.LITERAL_BLOCK: return getBlockValue(input, valueStart, valueEnd, scalar.indent, scalar.chomping, false);
		case SCALAR_STYLE.FOLDED_BLOCK: return getBlockValue(input, valueStart, valueEnd, scalar.indent, scalar.chomping, true);
		default: return getPlainValue(input, valueStart, valueEnd);
	}
}
var DEFAULT_TAG_HANDLERS = Object.assign(Object.create(null), {
	"!": "!",
	"!!": "tag:yaml.org,2002:"
});
var TAG_SUFFIX_CHARS = "-#;/?:@&=+$_.~*'()";
var TAG_URI_CHARS = TAG_SUFFIX_CHARS + "!,[]";
var HEX = "0123456789ABCDEF";
function percentByte(byte) {
	return "%" + HEX[byte >> 4] + HEX[byte & 15];
}
function tagPercentEncode(source, isSuffix) {
	const allowed = isSuffix ? TAG_SUFFIX_CHARS : TAG_URI_CHARS;
	let result = "";
	for (let index = 0; index < source.length; index++) {
		let ch = source.charCodeAt(index);
		if (ch >= 48 && ch <= 57 || ch >= 65 && ch <= 90 || ch >= 97 && ch <= 122 || allowed.includes(source[index])) {
			result += source[index];
			continue;
		}
		if (ch >= 55296 && ch <= 56319) ch = 65536 + ((ch & 1023) << 10) + (source.charCodeAt(++index) & 1023);
		if (ch < 128) result += percentByte(ch);
		else if (ch < 2048) result += percentByte(192 | ch >> 6) + percentByte(128 | ch & 63);
		else if (ch < 65536) result += percentByte(224 | ch >> 12) + percentByte(128 | ch >> 6 & 63) + percentByte(128 | ch & 63);
		else result += percentByte(240 | ch >> 18) + percentByte(128 | ch >> 12 & 63) + percentByte(128 | ch >> 6 & 63) + percentByte(128 | ch & 63);
	}
	return result;
}
function tagPercentDecode(source) {
	let result = "";
	let index = 0;
	while (index < source.length) {
		if (source.charCodeAt(index) !== 37) {
			result += source[index++];
			continue;
		}
		let ch = parseInt(source.slice(index + 1, index + 3), 16);
		index += 3;
		if (ch >= 192) {
			let remaining = ch < 224 ? 1 : ch < 240 ? 2 : 3;
			ch &= (1 << 6 - remaining) - 1;
			while (remaining-- > 0) {
				ch = ch << 6 | parseInt(source.slice(index + 1, index + 3), 16) & 63;
				index += 3;
			}
		}
		if (ch < 65536) result += String.fromCharCode(ch);
		else {
			ch -= 65536;
			result += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
		}
	}
	return result;
}
function tagNameFull(rawTag, tagHandlers) {
	if (rawTag.startsWith("!<") && rawTag.endsWith(">")) return tagPercentDecode(rawTag.slice(2, -1));
	const handleEnd = rawTag.indexOf("!", 1);
	const handle = handleEnd === -1 ? "!" : rawTag.slice(0, handleEnd + 1);
	return tagPercentDecode(tagHandlers?.[handle] ?? DEFAULT_TAG_HANDLERS[handle] ?? handle) + tagPercentDecode(rawTag.slice(handle.length));
}
function tagNameShort(fullTag) {
	let tag = fullTag;
	if (tag.charCodeAt(0) === 33) {
		tag = tag.slice(1);
		return `!${tagPercentEncode(tag, true)}`;
	}
	if (tag.slice(0, 18) === "tag:yaml.org,2002:") return `!!${tagPercentEncode(tag.slice(18), true)}`;
	return `!<${tagPercentEncode(tag, false)}>`;
}
var NO_RANGE$2 = -1;
var MERGE_TAG_NAME = "tag:yaml.org,2002:merge";
var DEFAULT_CONSTRUCTOR_OPTIONS = {
	filename: "",
	schema: CORE_SCHEMA,
	json: false,
	maxTotalMergeKeys: 1e4,
	maxAliases: -1
};
function eventPosition$1(event) {
	if ("tagStart" in event && event.tagStart !== NO_RANGE$2) return event.tagStart;
	if ("anchorStart" in event && event.anchorStart !== NO_RANGE$2) return event.anchorStart;
	if ("valueStart" in event && event.valueStart !== NO_RANGE$2) return event.valueStart;
	if ("start" in event) return event.start;
	return 0;
}
function throwError$1(state, message) {
	YAMLException.throwAt(state.source, state.position, message, state.filename);
}
function finalizeCollection(state, position, tag, carrier) {
	try {
		return tag.finalize(carrier);
	} catch (error) {
		if (error instanceof YAMLException) throw error;
		YAMLException.throwAt(state.source, position, error instanceof Error ? error.message : String(error), state.filename);
	}
}
function constructScalar(state, event) {
	const source = getScalarValue(state.source, event);
	const rawTag = event.tagStart === NO_RANGE$2 ? "" : state.source.slice(event.tagStart, event.tagEnd);
	const strTag = state.schema.defaultScalarTag;
	if (rawTag !== "") {
		if (rawTag === "!") return {
			value: source,
			tag: strTag
		};
		const tagName = tagNameFull(rawTag, state.tagHandlers);
		const scalarTag = state.schema.lookupScalarTag(tagName);
		if (scalarTag) {
			const result = scalarTag.resolve(source, true, tagName);
			if (result === NOT_RESOLVED) throwError$1(state, `cannot resolve a node with !<${tagName}> explicit tag`);
			return {
				value: result,
				tag: scalarTag
			};
		}
		const collectionTagDef = state.schema.lookupMappingTag(tagName) ?? state.schema.lookupSequenceTag(tagName);
		if (collectionTagDef) {
			if (source !== "") throwError$1(state, `cannot resolve a node with !<${tagName}> explicit tag`);
			const carrier = collectionTagDef.create(tagName);
			return {
				value: collectionTagDef.carrierIsResult ? carrier : finalizeCollection(state, state.position, collectionTagDef, carrier),
				tag: collectionTagDef
			};
		}
		throwError$1(state, `unknown scalar tag !<${tagName}>`);
	}
	if (event.style === SCALAR_STYLE.PLAIN) return state.schema.resolveImplicitScalarTag(source);
	return {
		value: strTag.resolve(source, false, strTag.tagName),
		tag: strTag
	};
}
function collectionTagName(state, event, defaultTagName) {
	const rawTag = event.tagStart === NO_RANGE$2 ? "" : state.source.slice(event.tagStart, event.tagEnd);
	return rawTag === "" || rawTag === "!" ? defaultTagName : tagNameFull(rawTag, state.tagHandlers);
}
function isMappingTag(tag) {
	return tag.nodeKind === "mapping";
}
function chargeMergeWork(state) {
	state.totalMergeKeys++;
	if (state.maxTotalMergeKeys !== -1 && state.totalMergeKeys > state.maxTotalMergeKeys) throwError$1(state, `merge keys exceeded maxTotalMergeKeys (${state.maxTotalMergeKeys})`);
}
function mergeKeys(state, frame, source, sourceTag) {
	chargeMergeWork(state);
	for (const sourceKey of sourceTag.keys(source)) {
		chargeMergeWork(state);
		if (frame.tag.has(frame.value, sourceKey)) continue;
		const err = frame.tag.addPair(frame.value, sourceKey, sourceTag.get(source, sourceKey));
		if (err) throwError$1(state, err);
		frame.overridable ??= /* @__PURE__ */ new Set();
		frame.overridable.add(sourceKey);
	}
}
function mergeSource(state, frame, source, sourceTag) {
	state.position = frame.keyPosition;
	if (isMappingTag(sourceTag)) mergeKeys(state, frame, source, sourceTag);
	else if (sourceTag.nodeKind === "sequence" && Array.isArray(source)) {
		if (source.length > 100) throwError$1(state, "abnormal merge sequence size");
		for (const element of source) {
			const elementTag = state.nodeTags.get(element);
			if (!elementTag) throwError$1(state, "cannot merge mappings; the provided source object is unacceptable");
			mergeKeys(state, frame, element, elementTag);
		}
	} else throwError$1(state, "cannot merge mappings; the provided source object is unacceptable");
}
function addMappingValue(state, frame, key, value, tag) {
	state.position = frame.keyPosition;
	if (frame.keyIsMerge) {
		mergeSource(state, frame, value, tag);
		return;
	}
	if (!state.json && frame.tag.has(frame.value, key) && !frame.overridable?.has(key)) throwError$1(state, "duplicated mapping key");
	const err = frame.tag.addPair(frame.value, key, value);
	if (err) throwError$1(state, err);
	frame.overridable?.delete(key);
}
function addValue(state, value, tag) {
	const frame = state.frames[state.frames.length - 1];
	if (frame.kind === "document") {
		frame.value = value;
		frame.hasValue = true;
	} else if (frame.kind === "sequence") {
		if (isMappingTag(tag)) state.nodeTags.set(value, tag);
		const err = frame.tag.addItem(frame.value, value, frame.index++);
		if (err) throwError$1(state, err);
	} else if (frame.hasKey) {
		const key = frame.key;
		frame.key = void 0;
		frame.hasKey = false;
		addMappingValue(state, frame, key, value, tag);
	} else {
		frame.key = value;
		frame.keyPosition = state.position;
		frame.hasKey = true;
		frame.keyIsMerge = tag.tagName === MERGE_TAG_NAME;
	}
}
function storeAnchor(state, event, value, tag, isValueFinal) {
	if (event.anchorStart !== NO_RANGE$2) {
		const anchor = {
			value,
			tag,
			isValueFinal
		};
		state.anchors.set(state.source.slice(event.anchorStart, event.anchorEnd), anchor);
		return anchor;
	}
	return null;
}
/**
* Constructs JavaScript documents directly from parser events, without an
* intermediate AST.
*
* @category Events
*/
function constructFromEvents(events, options) {
	const state = {
		...DEFAULT_CONSTRUCTOR_OPTIONS,
		...options,
		events,
		documents: [],
		eventIndex: 0,
		position: 0,
		frames: [],
		anchors: /* @__PURE__ */ new Map(),
		nodeTags: /* @__PURE__ */ new Map(),
		tagHandlers: Object.create(null),
		totalMergeKeys: 0,
		aliasCount: 0
	};
	while (state.eventIndex < state.events.length) {
		const event = state.events[state.eventIndex++];
		state.position = eventPosition$1(event);
		switch (event.type) {
			case EVENT_ID.DOCUMENT:
				state.anchors = /* @__PURE__ */ new Map();
				state.nodeTags = /* @__PURE__ */ new Map();
				state.aliasCount = 0;
				state.tagHandlers = Object.create(null);
				for (const directive of event.directives) if (directive.kind === "tag") state.tagHandlers[directive.handle] = directive.prefix;
				state.frames.push({
					kind: "document",
					position: state.position,
					value: void 0,
					hasValue: false
				});
				break;
			case EVENT_ID.SCALAR: {
				const { value, tag } = constructScalar(state, event);
				storeAnchor(state, event, value, tag, true);
				addValue(state, value, tag);
				break;
			}
			case EVENT_ID.SEQUENCE: {
				const tagName = collectionTagName(state, event, "tag:yaml.org,2002:seq");
				const tag = state.schema.lookupSequenceTag(tagName);
				if (!tag) throwError$1(state, `unknown sequence tag !<${tagName}>`);
				const value = tag.create(tagName);
				const anchor = storeAnchor(state, event, value, tag, tag.carrierIsResult);
				state.frames.push({
					kind: "sequence",
					position: state.position,
					value,
					tag,
					anchor,
					index: 0
				});
				break;
			}
			case EVENT_ID.MAPPING: {
				const tagName = collectionTagName(state, event, "tag:yaml.org,2002:map");
				const tag = state.schema.lookupMappingTag(tagName);
				if (!tag) throwError$1(state, `unknown mapping tag !<${tagName}>`);
				const value = tag.create(tagName);
				const anchor = storeAnchor(state, event, value, tag, tag.carrierIsResult);
				state.frames.push({
					kind: "mapping",
					position: state.position,
					value,
					tag,
					anchor,
					key: void 0,
					keyPosition: state.position,
					hasKey: false,
					keyIsMerge: false,
					overridable: null
				});
				break;
			}
			case EVENT_ID.ALIAS: {
				if (state.maxAliases !== -1 && ++state.aliasCount > state.maxAliases) throwError$1(state, `aliases exceeded maxAliases (${state.maxAliases})`);
				const name = state.source.slice(event.anchorStart, event.anchorEnd);
				const anchor = state.anchors.get(name);
				if (!anchor) throwError$1(state, `unidentified alias "${name}"`);
				if (!anchor.isValueFinal) throwError$1(state, `recursive alias "${name}" is not supported for tag ${anchor.tag.tagName} because it uses finalize()`);
				addValue(state, anchor.value, anchor.tag);
				break;
			}
			case EVENT_ID.POP: {
				const frame = state.frames.pop();
				if (frame.kind === "mapping" && frame.hasKey) {
					state.position = frame.keyPosition;
					throwError$1(state, "incomplete mapping pair in event stream");
				}
				if (frame.kind === "document") state.documents.push(frame.value);
				else {
					const value = frame.tag.carrierIsResult ? frame.value : finalizeCollection(state, frame.position, frame.tag, frame.value);
					if (frame.anchor) {
						frame.anchor.value = value;
						frame.anchor.isValueFinal = true;
					}
					addValue(state, value, frame.tag);
				}
				break;
			}
		}
	}
	return state.documents;
}
var NO_RANGE$1 = -1;
var HAS_OWN = Object.prototype.hasOwnProperty;
var CONTEXT_FLOW_IN = 1;
var CONTEXT_FLOW_OUT = 2;
var CONTEXT_BLOCK_IN = 3;
var CONTEXT_BLOCK_OUT = 4;
var PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
var PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
var PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
var NS_URI_CHAR = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$,_.!~*'()\[\]])`;
var NS_TAG_CHAR = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$.~*'()_])`;
var PATTERN_TAG_URI = new RegExp(`^(?:${NS_URI_CHAR})*$`);
var PATTERN_TAG_SUFFIX = new RegExp(`^(?:${NS_TAG_CHAR})+$`);
var PATTERN_TAG_PREFIX = new RegExp(`^(?:!(?:${NS_URI_CHAR})*|${NS_TAG_CHAR}(?:${NS_URI_CHAR})*)$`);
var DEFAULT_PARSER_OPTIONS = {
	filename: "",
	maxDepth: 100
};
function addDocumentEvent(state, explicitStart, explicitEnd) {
	state.events.push({
		type: EVENT_ID.DOCUMENT,
		explicitStart,
		explicitEnd,
		directives: state.directives
	});
}
function addSequenceEvent(state, start, anchorStart, anchorEnd, tagStart, tagEnd, style) {
	state.events.push({
		type: EVENT_ID.SEQUENCE,
		start,
		anchorStart,
		anchorEnd,
		tagStart,
		tagEnd,
		style
	});
}
function addMappingEvent(state, start, anchorStart, anchorEnd, tagStart, tagEnd, style) {
	state.events.push({
		type: EVENT_ID.MAPPING,
		start,
		anchorStart,
		anchorEnd,
		tagStart,
		tagEnd,
		style
	});
}
function insertFlowPairMappingEvent(state, snapshot) {
	state.events.splice(snapshot.eventsLength, 0, {
		type: EVENT_ID.MAPPING,
		start: snapshot.position,
		anchorStart: NO_RANGE$1,
		anchorEnd: NO_RANGE$1,
		tagStart: NO_RANGE$1,
		tagEnd: NO_RANGE$1,
		style: COLLECTION_STYLE.FLOW
	});
}
function addScalarEvent(state, valueStart, valueEnd, anchorStart, anchorEnd, tagStart, tagEnd, style, chomping = CHOMPING_MODE.CLIP, indent = -1, fast = false) {
	state.events.push({
		type: EVENT_ID.SCALAR,
		valueStart,
		valueEnd,
		anchorStart,
		anchorEnd,
		tagStart,
		tagEnd,
		style,
		chomping,
		indent,
		fast
	});
}
function addAliasEvent(state, anchorStart, anchorEnd) {
	state.events.push({
		type: EVENT_ID.ALIAS,
		anchorStart,
		anchorEnd
	});
}
function addPopEvent(state) {
	state.events.push({ type: EVENT_ID.POP });
}
function addEmptyScalarEvent(state) {
	addScalarEvent(state, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, SCALAR_STYLE.PLAIN);
}
function emptyProperties() {
	return {
		anchorStart: NO_RANGE$1,
		anchorEnd: NO_RANGE$1,
		tagStart: NO_RANGE$1,
		tagEnd: NO_RANGE$1
	};
}
function snapshotState(state) {
	return {
		position: state.position,
		line: state.line,
		lineStart: state.lineStart,
		lineIndent: state.lineIndent,
		firstTabInLine: state.firstTabInLine,
		eventsLength: state.events.length
	};
}
function restoreState(state, snapshot) {
	state.position = snapshot.position;
	state.line = snapshot.line;
	state.lineStart = snapshot.lineStart;
	state.lineIndent = snapshot.lineIndent;
	state.firstTabInLine = snapshot.firstTabInLine;
	state.events.length = snapshot.eventsLength;
}
function throwError(state, message) {
	YAMLException.throwAt(state.input.slice(0, state.length), state.position, message, state.filename);
}
function isEol(c) {
	return c === 10 || c === 13;
}
function isWhiteSpace(c) {
	return c === 9 || c === 32;
}
function isWsOrEol(c) {
	return isWhiteSpace(c) || isEol(c);
}
function isWsOrEolOrEnd(c) {
	return c === 0 || isWsOrEol(c);
}
function isFlowIndicator(c) {
	return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
}
function fromDecimalCode(c) {
	return c >= 48 && c <= 57 ? c - 48 : -1;
}
function fromHexCode(c) {
	if (c >= 48 && c <= 57) return c - 48;
	const lc = c | 32;
	if (lc >= 97 && lc <= 102) return lc - 97 + 10;
	return -1;
}
function escapedHexLen(c) {
	if (c === 120) return 2;
	if (c === 117) return 4;
	if (c === 85) return 8;
	return 0;
}
function isSimpleEscape(c) {
	return c === 48 || c === 97 || c === 98 || c === 116 || c === 9 || c === 110 || c === 118 || c === 102 || c === 114 || c === 101 || c === 32 || c === 34 || c === 47 || c === 92 || c === 78 || c === 95 || c === 76 || c === 80;
}
function consumeLineBreak(state) {
	if (state.input.charCodeAt(state.position) === 10) state.position++;
	else {
		state.position++;
		if (state.input.charCodeAt(state.position) === 10) state.position++;
	}
	state.line++;
	state.lineStart = state.position;
	state.lineIndent = 0;
	state.firstTabInLine = -1;
}
function skipSeparationSpace(state, allowComments) {
	let lineBreaks = 0;
	let ch = state.input.charCodeAt(state.position);
	let hasSeparation = state.position === state.lineStart || isWsOrEol(state.input.charCodeAt(state.position - 1));
	while (ch !== 0) {
		while (isWhiteSpace(ch)) {
			hasSeparation = true;
			if (ch === 9 && state.firstTabInLine === -1) state.firstTabInLine = state.position;
			ch = state.input.charCodeAt(++state.position);
		}
		if (allowComments && hasSeparation && ch === 35) do
			ch = state.input.charCodeAt(++state.position);
		while (!isEol(ch) && ch !== 0);
		if (!isEol(ch)) break;
		consumeLineBreak(state);
		lineBreaks++;
		hasSeparation = true;
		ch = state.input.charCodeAt(state.position);
		while (ch === 32) {
			state.lineIndent++;
			ch = state.input.charCodeAt(++state.position);
		}
	}
	return lineBreaks;
}
function testDocumentSeparator(state, position = state.position) {
	const ch = state.input.charCodeAt(position);
	if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(position + 1) && ch === state.input.charCodeAt(position + 2)) {
		const following = state.input.charCodeAt(position + 3);
		return following === 0 || isWsOrEol(following);
	}
	return false;
}
function skipByteOrderMark(state) {
	if (state.position === state.lineStart && state.input.charCodeAt(state.position) === 65279) {
		state.position++;
		state.lineStart = state.position;
	}
}
function testDocumentBoundary(state) {
	if (state.position !== state.lineStart) return false;
	if (testDocumentSeparator(state)) return true;
	if (state.input.charCodeAt(state.position) !== 65279) return false;
	const snapshot = snapshotState(state);
	skipByteOrderMark(state);
	skipSeparationSpace(state, true);
	const ch = state.input.charCodeAt(state.position);
	const result = state.position === state.lineStart && (ch === 37 || ch === 45 && testDocumentSeparator(state));
	restoreState(state, snapshot);
	return result;
}
function skipUntilLineEnd(state) {
	let ch = state.input.charCodeAt(state.position);
	while (ch !== 0 && !isEol(ch)) ch = state.input.charCodeAt(++state.position);
}
function checkPrintable(state, start, end) {
	const match = PATTERN_NON_PRINTABLE.exec(state.input.slice(start, end));
	if (match !== null) {
		state.position = start + match.index + match[0].length - 1;
		throwError(state, "the stream contains non-printable characters");
	}
}
function readTagProperty(state, props, inFlow) {
	if (state.input.charCodeAt(state.position) !== 33) return false;
	if (props.tagStart !== NO_RANGE$1) throwError(state, "duplication of a tag property");
	const start = state.position;
	let isVerbatim = false;
	let isNamed = false;
	let tagHandle = "!";
	let ch = state.input.charCodeAt(++state.position);
	if (ch === 60) {
		isVerbatim = true;
		ch = state.input.charCodeAt(++state.position);
	} else if (ch === 33) {
		isNamed = true;
		tagHandle = "!!";
		ch = state.input.charCodeAt(++state.position);
	}
	let suffixStart = state.position;
	let tagName;
	if (isVerbatim) {
		while (ch !== 0 && ch !== 62) ch = state.input.charCodeAt(++state.position);
		if (ch !== 62) throwError(state, "unexpected end of the stream within a verbatim tag");
		tagName = state.input.slice(suffixStart, state.position);
		state.position++;
	} else {
		while (ch !== 0 && !isWsOrEol(ch) && !(inFlow && isFlowIndicator(ch))) {
			if (ch === 33) {
				if (!isNamed) {
					tagHandle = state.input.slice(suffixStart - 1, state.position + 1);
					if (!PATTERN_TAG_HANDLE.test(tagHandle)) throwError(state, "named tag handle cannot contain such characters");
					isNamed = true;
					suffixStart = state.position + 1;
				} else throwError(state, "tag suffix cannot contain exclamation marks");
			}
			ch = state.input.charCodeAt(++state.position);
		}
		tagName = state.input.slice(suffixStart, state.position);
		if (PATTERN_FLOW_INDICATORS.test(tagName)) throwError(state, "tag suffix cannot contain flow indicator characters");
	}
	if (tagName && !(isVerbatim ? PATTERN_TAG_URI.test(tagName) : PATTERN_TAG_SUFFIX.test(tagName))) throwError(state, `tag name cannot contain such characters: ${tagName}`);
	if (!isVerbatim && tagHandle !== "!" && tagHandle !== "!!" && !HAS_OWN.call(state.tagHandlers, tagHandle)) throwError(state, `undeclared tag handle "${tagHandle}"`);
	props.tagStart = start;
	props.tagEnd = state.position;
	return true;
}
function readAnchorProperty(state, props) {
	if (state.input.charCodeAt(state.position) !== 38) return false;
	if (props.anchorStart !== NO_RANGE$1) throwError(state, "duplication of an anchor property");
	state.position++;
	const start = state.position;
	while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)) && !isFlowIndicator(state.input.charCodeAt(state.position))) state.position++;
	if (state.position === start) throwError(state, "name of an anchor node must contain at least one character");
	props.anchorStart = start;
	props.anchorEnd = state.position;
	return true;
}
function readAlias(state, props) {
	if (state.input.charCodeAt(state.position) !== 42) return false;
	if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) throwError(state, "alias node should not have any properties");
	state.position++;
	const start = state.position;
	while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)) && !isFlowIndicator(state.input.charCodeAt(state.position))) state.position++;
	if (state.position === start) throwError(state, "name of an alias node must contain at least one character");
	addAliasEvent(state, start, state.position);
	return true;
}
function readFlowScalarBreak(state, nodeIndent) {
	skipSeparationSpace(state, false);
	if (state.lineIndent < nodeIndent) throwError(state, "deficient indentation");
}
function readSingleQuotedScalar(state, nodeIndent, props) {
	if (state.input.charCodeAt(state.position) !== 39) return false;
	state.position++;
	const start = state.position;
	let simple = true;
	while (state.input.charCodeAt(state.position) !== 0) {
		const ch = state.input.charCodeAt(state.position);
		if (ch === 39) {
			if (state.input.charCodeAt(state.position + 1) === 39) {
				simple = false;
				state.position += 2;
				continue;
			}
			const end = state.position;
			state.position++;
			addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.SINGLE_QUOTED, CHOMPING_MODE.CLIP, -1, simple);
			return true;
		}
		if (isEol(ch)) {
			simple = false;
			readFlowScalarBreak(state, nodeIndent);
		} else if (state.position === state.lineStart && testDocumentSeparator(state)) throwError(state, "unexpected end of the document within a single quoted scalar");
		else if (ch !== 9 && ch < 32) throwError(state, "expected valid JSON character");
		else state.position++;
	}
	throwError(state, "unexpected end of the stream within a single quoted scalar");
}
function readDoubleQuotedScalar(state, nodeIndent, props) {
	if (state.input.charCodeAt(state.position) !== 34) return false;
	state.position++;
	const start = state.position;
	let simple = true;
	while (state.input.charCodeAt(state.position) !== 0) {
		const ch = state.input.charCodeAt(state.position);
		if (ch === 34) {
			const end = state.position;
			state.position++;
			addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.DOUBLE_QUOTED, CHOMPING_MODE.CLIP, -1, simple);
			return true;
		}
		if (ch === 92) {
			simple = false;
			const escapeStart = state.position;
			const escaped = state.input.charCodeAt(++state.position);
			if (isEol(escaped)) readFlowScalarBreak(state, nodeIndent);
			else if (isSimpleEscape(escaped)) state.position++;
			else {
				let hexLength = escapedHexLen(escaped);
				let codePoint = 0;
				if (hexLength === 0) throwError(state, "unknown escape sequence");
				while (hexLength-- > 0) {
					state.position++;
					const digit = fromHexCode(state.input.charCodeAt(state.position));
					if (digit < 0) throwError(state, "expected hexadecimal character");
					codePoint = codePoint * 16 + digit;
				}
				if (codePoint > 1114111) {
					state.position = escapeStart;
					throwError(state, "expected a valid Unicode code point");
				}
				state.position++;
			}
		} else if (isEol(ch)) {
			simple = false;
			readFlowScalarBreak(state, nodeIndent);
		} else if (state.position === state.lineStart && testDocumentSeparator(state)) throwError(state, "unexpected end of the document within a double quoted scalar");
		else if (ch !== 9 && ch < 32) throwError(state, "expected valid JSON character");
		else state.position++;
	}
	throwError(state, "unexpected end of the stream within a double quoted scalar");
}
function readBlockScalar(state, parentIndent, props) {
	const ch = state.input.charCodeAt(state.position);
	let chomping = CHOMPING_MODE.CLIP;
	let indent = -1;
	let detectedIndent = false;
	if (ch !== 124 && ch !== 62) return false;
	const style = ch === 124 ? SCALAR_STYLE.LITERAL_BLOCK : SCALAR_STYLE.FOLDED_BLOCK;
	state.position++;
	while (state.input.charCodeAt(state.position) !== 0) {
		const current = state.input.charCodeAt(state.position);
		const digit = fromDecimalCode(current);
		if (current === 43 || current === 45) {
			if (chomping !== CHOMPING_MODE.CLIP) throwError(state, "repeat of a chomping mode identifier");
			chomping = current === 43 ? CHOMPING_MODE.KEEP : CHOMPING_MODE.STRIP;
			state.position++;
		} else if (digit >= 0) {
			if (digit === 0) throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
			if (detectedIndent) throwError(state, "repeat of an indentation width identifier");
			indent = parentIndent + digit - 1;
			detectedIndent = true;
			state.position++;
		} else break;
	}
	let hadWhitespace = false;
	while (isWhiteSpace(state.input.charCodeAt(state.position))) {
		hadWhitespace = true;
		state.position++;
	}
	if (hadWhitespace && state.input.charCodeAt(state.position) === 35) skipUntilLineEnd(state);
	if (isEol(state.input.charCodeAt(state.position))) consumeLineBreak(state);
	else if (state.input.charCodeAt(state.position) !== 0) throwError(state, "a line break is expected");
	let contentIndent = detectedIndent ? indent : -1;
	let maxLeadingIndent = 0;
	const valueStart = state.position;
	let valueEnd = state.position;
	while (state.input.charCodeAt(state.position) !== 0) {
		const linePosition = state.position;
		let column = 0;
		while (state.input.charCodeAt(linePosition + column) === 32) column++;
		const first = state.input.charCodeAt(linePosition + column);
		if (first === 0) {
			if (contentIndent >= 0) {
				if (column > contentIndent) valueEnd = linePosition + column;
			} else if (column > 0) valueEnd = linePosition + column;
			break;
		}
		if (testDocumentBoundary(state)) break;
		if (!detectedIndent && contentIndent === -1 && isEol(first)) maxLeadingIndent = Math.max(maxLeadingIndent, column);
		if (!detectedIndent && contentIndent === -1 && !isEol(first)) {
			if (first === 9 && column < parentIndent) {
				state.position = linePosition + column;
				throwError(state, "tab characters must not be used in indentation");
			}
			if (column >= parentIndent && column < maxLeadingIndent) {
				state.position = linePosition + column;
				throwError(state, "bad indentation of a mapping entry");
			}
		}
		if (contentIndent === -1 && first !== 0 && !isEol(first) && column < parentIndent) {
			state.lineIndent = column;
			state.position = linePosition + column;
			break;
		}
		if (!detectedIndent && first !== 0 && !isEol(first) && contentIndent === -1) contentIndent = column;
		const requiredIndent = contentIndent === -1 ? parentIndent + 1 : contentIndent;
		if (first !== 0 && !isEol(first) && column < requiredIndent) {
			state.lineIndent = column;
			state.position = linePosition + column;
			break;
		}
		skipUntilLineEnd(state);
		valueEnd = state.position;
		if (isEol(state.input.charCodeAt(state.position))) {
			consumeLineBreak(state);
			valueEnd = state.position;
		}
	}
	checkPrintable(state, valueStart, valueEnd);
	addScalarEvent(state, valueStart, valueEnd, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, style, chomping, contentIndent);
	return true;
}
function canStartPlainScalar(state, nodeContext) {
	const ch = state.input.charCodeAt(state.position);
	const inFlow = nodeContext === CONTEXT_FLOW_IN;
	if (ch === 0 || isWsOrEol(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96 || isFlowIndicator(ch)) return false;
	if (ch === 63 || ch === 45) {
		const following = state.input.charCodeAt(state.position + 1);
		if (isWsOrEolOrEnd(following) || inFlow && isFlowIndicator(following)) return false;
	}
	return true;
}
function readPlainScalar(state, nodeIndent, nodeContext, props) {
	if (!canStartPlainScalar(state, nodeContext)) return false;
	const start = state.position;
	let end = state.position;
	let ch = state.input.charCodeAt(state.position);
	const inFlow = nodeContext === CONTEXT_FLOW_IN;
	let multiline = false;
	while (ch !== 0) {
		if (testDocumentBoundary(state)) break;
		if (ch === 58) {
			const following = state.input.charCodeAt(state.position + 1);
			if (isWsOrEolOrEnd(following) || inFlow && isFlowIndicator(following)) break;
		} else if (ch === 35) {
			if (isWsOrEol(state.input.charCodeAt(state.position - 1))) break;
		} else if (inFlow && isFlowIndicator(ch)) break;
		else if (isEol(ch)) {
			const savedPosition = state.position;
			const savedLine = state.line;
			const savedLineStart = state.lineStart;
			const savedLineIndent = state.lineIndent;
			skipSeparationSpace(state, false);
			if (state.lineIndent >= nodeIndent) {
				multiline = true;
				ch = state.input.charCodeAt(state.position);
				continue;
			}
			state.position = savedPosition;
			state.line = savedLine;
			state.lineStart = savedLineStart;
			state.lineIndent = savedLineIndent;
			break;
		}
		if (!isWhiteSpace(ch)) end = state.position + 1;
		ch = state.input.charCodeAt(++state.position);
	}
	if (end === start) return false;
	checkPrintable(state, start, end);
	addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.PLAIN, CHOMPING_MODE.CLIP, -1, !multiline);
	return true;
}
function skipFlowSeparationSpace(state, nodeIndent) {
	const startLine = state.line;
	skipSeparationSpace(state, true);
	if (state.line > startLine && state.lineIndent < nodeIndent || state.firstTabInLine !== -1 && state.lineIndent < nodeIndent) throwError(state, "deficient indentation");
}
function readFlowCollection(state, nodeIndent, props) {
	const ch = state.input.charCodeAt(state.position);
	const isMapping = ch === 123;
	const start = state.position;
	let readNext = true;
	if (ch !== 91 && ch !== 123) return false;
	const terminator = isMapping ? 125 : 93;
	if (isMapping) addMappingEvent(state, start, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.FLOW);
	else addSequenceEvent(state, start, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.FLOW);
	state.position++;
	while (state.input.charCodeAt(state.position) !== 0) {
		skipFlowSeparationSpace(state, nodeIndent);
		let ch = state.input.charCodeAt(state.position);
		if (ch === terminator) {
			state.position++;
			addPopEvent(state);
			return true;
		} else if (!readNext) throwError(state, "missed comma between flow collection entries");
		else if (ch === 44) throwError(state, "expected the node content, but found ','");
		let isPair = false;
		let isExplicitPair = false;
		if (ch === 63 && isWsOrEol(state.input.charCodeAt(state.position + 1))) {
			isPair = isExplicitPair = true;
			state.position += 1;
			skipFlowSeparationSpace(state, nodeIndent);
		}
		const entryLine = state.line;
		const entryStart = snapshotState(state);
		const keyWasRead = parseNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
		skipFlowSeparationSpace(state, nodeIndent);
		ch = state.input.charCodeAt(state.position);
		if ((isMapping || isExplicitPair || state.line === entryLine) && ch === 58) {
			isPair = true;
			state.position++;
			skipFlowSeparationSpace(state, nodeIndent);
			if (!isMapping) {
				insertFlowPairMappingEvent(state, entryStart);
				if (!keyWasRead) addEmptyScalarEvent(state);
			} else if (!keyWasRead) addEmptyScalarEvent(state);
			if (!parseNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true)) addEmptyScalarEvent(state);
			skipFlowSeparationSpace(state, nodeIndent);
			if (!isMapping) addPopEvent(state);
		} else if (isMapping && isPair) {
			if (!keyWasRead) addEmptyScalarEvent(state);
			addEmptyScalarEvent(state);
		} else if (isMapping) addEmptyScalarEvent(state);
		else if (isPair) {
			insertFlowPairMappingEvent(state, entryStart);
			if (!keyWasRead) addEmptyScalarEvent(state);
			addEmptyScalarEvent(state);
			addPopEvent(state);
		}
		ch = state.input.charCodeAt(state.position);
		if (ch === 44) {
			readNext = true;
			state.position++;
		} else readNext = false;
	}
	throwError(state, "unexpected end of the stream within a flow collection");
}
function readBlockSequence(state, nodeIndent, props) {
	if (state.firstTabInLine !== -1 || state.input.charCodeAt(state.position) !== 45 || !isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) return false;
	addSequenceEvent(state, state.position, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.BLOCK);
	while (state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) {
		if (state.firstTabInLine !== -1) {
			state.position = state.firstTabInLine;
			throwError(state, "tab characters must not be used in indentation");
		}
		const entryLine = state.line;
		state.position++;
		const hadBreak = skipSeparationSpace(state, true) > 0;
		if (state.firstTabInLine !== -1 && state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) throwError(state, "bad indentation of a sequence entry");
		if (hadBreak && state.lineIndent <= nodeIndent) addEmptyScalarEvent(state);
		else parseNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
		skipSeparationSpace(state, true);
		if (state.lineIndent < nodeIndent || state.position >= state.length) break;
		if (state.lineIndent > nodeIndent) throwError(state, "bad indentation of a sequence entry");
		if (state.line === entryLine && state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) throwError(state, "bad indentation of a sequence entry");
	}
	addPopEvent(state);
	return true;
}
function readBlockMapping(state, nodeIndent, flowIndent, props) {
	let atExplicitKey = false;
	let detected = false;
	let mappingOpened = false;
	let pendingExplicitKey = false;
	if (state.firstTabInLine !== -1) return false;
	let ch = state.input.charCodeAt(state.position);
	while (ch !== 0) {
		if (!atExplicitKey && state.firstTabInLine !== -1) {
			state.position = state.firstTabInLine;
			throwError(state, "tab characters must not be used in indentation");
		}
		const following = state.input.charCodeAt(state.position + 1);
		const entryLine = state.line;
		if ((ch === 63 || ch === 58) && isWsOrEolOrEnd(following)) {
			if (!mappingOpened) {
				addMappingEvent(state, state.position, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.BLOCK);
				mappingOpened = true;
			}
			if (ch === 63) {
				if (atExplicitKey) addEmptyScalarEvent(state);
				detected = true;
				atExplicitKey = true;
			} else if (atExplicitKey) atExplicitKey = false;
			else {
				addEmptyScalarEvent(state);
				detected = true;
				atExplicitKey = false;
			}
			state.position += 1;
			pendingExplicitKey = true;
		} else {
			if (atExplicitKey) {
				addEmptyScalarEvent(state);
				atExplicitKey = false;
			}
			const beforeKey = snapshotState(state);
			if (!parseNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) break;
			if (state.line === entryLine) {
				ch = state.input.charCodeAt(state.position);
				while (isWhiteSpace(ch)) ch = state.input.charCodeAt(++state.position);
				if (ch === 58) {
					ch = state.input.charCodeAt(++state.position);
					if (!isWsOrEolOrEnd(ch)) throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
					if (!mappingOpened) {
						state.events.splice(beforeKey.eventsLength, 0, {
							type: EVENT_ID.MAPPING,
							start: beforeKey.position,
							anchorStart: props.anchorStart,
							anchorEnd: props.anchorEnd,
							tagStart: props.tagStart,
							tagEnd: props.tagEnd,
							style: COLLECTION_STYLE.BLOCK
						});
						mappingOpened = true;
					}
					detected = true;
					atExplicitKey = false;
					pendingExplicitKey = false;
				} else if (detected) throwError(state, "expected ':' after a mapping key");
				else {
					if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) {
						restoreState(state, beforeKey);
						return false;
					}
					return true;
				}
			} else if (detected) throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
			else {
				if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) {
					restoreState(state, beforeKey);
					return false;
				}
				return true;
			}
		}
		if (parseNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, pendingExplicitKey)) pendingExplicitKey = false;
		if (!atExplicitKey) {
			if (pendingExplicitKey) {
				addEmptyScalarEvent(state);
				pendingExplicitKey = false;
			}
		}
		skipSeparationSpace(state, true);
		ch = state.input.charCodeAt(state.position);
		if ((state.line === entryLine || state.lineIndent > nodeIndent) && ch !== 0) throwError(state, "bad indentation of a mapping entry");
		else if (state.lineIndent < nodeIndent) break;
	}
	if (!detected) return false;
	if (atExplicitKey) addEmptyScalarEvent(state);
	if (mappingOpened) addPopEvent(state);
	return true;
}
function parseNode(state, parentIndent, nodeContext, allowToSeek, allowCompact, allowPropertyMapping = true) {
	if (state.depth >= state.maxDepth) throwError(state, `nesting exceeded maxDepth (${state.maxDepth})`);
	state.depth++;
	let indentStatus = 1;
	let atNewLine = false;
	let hasContent = false;
	let propertyStart = null;
	const props = emptyProperties();
	let allowBlockScalars = nodeContext === CONTEXT_BLOCK_OUT || nodeContext === CONTEXT_BLOCK_IN;
	let allowBlockCollections = allowBlockScalars;
	const allowBlockStyles = allowBlockScalars;
	if (allowToSeek && skipSeparationSpace(state, true)) {
		atNewLine = true;
		if (state.lineIndent > parentIndent) indentStatus = 1;
		else if (state.lineIndent === parentIndent) indentStatus = 0;
		else indentStatus = -1;
	}
	if (indentStatus === 1) while (true) {
		const ch = state.input.charCodeAt(state.position);
		if (ch !== 33 && ch !== 38) break;
		if (atNewLine && indentStatus !== 1) break;
		if (atNewLine && allowBlockStyles && (props.tagStart !== NO_RANGE$1 || props.anchorStart !== NO_RANGE$1)) {
			const fallbackState = snapshotState(state);
			const flowIndent = parentIndent + 1;
			if (readBlockMapping(state, state.position - state.lineStart, flowIndent, props) && state.events[fallbackState.eventsLength]?.type === EVENT_ID.MAPPING) {
				state.depth--;
				return true;
			}
			restoreState(state, fallbackState);
		}
		if (atNewLine && (ch === 33 && props.tagStart !== NO_RANGE$1 || ch === 38 && props.anchorStart !== NO_RANGE$1)) break;
		const propertyState = snapshotState(state);
		if (!readTagProperty(state, props, nodeContext === CONTEXT_FLOW_IN) && !readAnchorProperty(state, props)) break;
		if (propertyStart === null) propertyStart = propertyState;
		if (skipSeparationSpace(state, true)) {
			atNewLine = true;
			allowBlockCollections = allowBlockStyles;
			if (state.lineIndent > parentIndent) indentStatus = 1;
			else if (state.lineIndent === parentIndent) indentStatus = 0;
			else indentStatus = -1;
		} else allowBlockCollections = false;
	}
	if (allowBlockCollections) allowBlockCollections = atNewLine || allowCompact;
	if (indentStatus === 1 || nodeContext === CONTEXT_BLOCK_OUT) {
		const flowIndent = nodeContext === CONTEXT_FLOW_IN || nodeContext === CONTEXT_FLOW_OUT ? parentIndent : parentIndent + 1;
		const blockIndent = state.position - state.lineStart;
		if (indentStatus === 1) {
			if (allowBlockCollections && (readBlockSequence(state, blockIndent, props) || readBlockMapping(state, blockIndent, flowIndent, props)) || readFlowCollection(state, flowIndent, props)) hasContent = true;
			else {
				const ch = state.input.charCodeAt(state.position);
				if (propertyStart !== null && allowPropertyMapping && allowBlockStyles && !allowBlockCollections && ch !== 124 && ch !== 62) {
					const fallbackState = snapshotState(state);
					const propertyIndent = propertyStart.position - propertyStart.lineStart;
					restoreState(state, propertyStart);
					if (readBlockMapping(state, propertyIndent, flowIndent, emptyProperties()) && state.events[fallbackState.eventsLength]?.type === EVENT_ID.MAPPING) hasContent = true;
					else restoreState(state, fallbackState);
				}
				if (!hasContent && (allowBlockScalars && readBlockScalar(state, flowIndent, props) || readSingleQuotedScalar(state, flowIndent, props) || readDoubleQuotedScalar(state, flowIndent, props) || readAlias(state, props) || readPlainScalar(state, flowIndent, nodeContext, props))) hasContent = true;
			}
		} else if (indentStatus === 0) hasContent = allowBlockCollections && readBlockSequence(state, blockIndent, props);
	}
	allowBlockScalars = allowBlockScalars && !hasContent;
	if (!hasContent && (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1 || allowBlockScalars)) {
		addScalarEvent(state, NO_RANGE$1, NO_RANGE$1, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.PLAIN);
		hasContent = true;
	}
	state.depth--;
	return hasContent || props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1;
}
function readDirective(state) {
	if (state.lineIndent > 0 || state.input.charCodeAt(state.position) !== 37) return false;
	state.position++;
	const nameStart = state.position;
	while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position))) state.position++;
	const name = state.input.slice(nameStart, state.position);
	const args = [];
	if (name.length === 0) throwError(state, "directive name must not be less than one character in length");
	while (state.input.charCodeAt(state.position) !== 0 && !isEol(state.input.charCodeAt(state.position))) {
		while (isWhiteSpace(state.input.charCodeAt(state.position))) state.position++;
		if (state.input.charCodeAt(state.position) === 35 || isEol(state.input.charCodeAt(state.position)) || state.input.charCodeAt(state.position) === 0) break;
		const start = state.position;
		while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position))) state.position++;
		args.push(state.input.slice(start, state.position));
	}
	if (isEol(state.input.charCodeAt(state.position))) consumeLineBreak(state);
	if (name === "YAML") {
		if (state.directives.some((directive) => directive.kind === "yaml")) throwError(state, "duplication of %YAML directive");
		if (args.length !== 1) throwError(state, "YAML directive accepts exactly one argument");
		const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
		if (match === null) throwError(state, "ill-formed argument of the YAML directive");
		if (parseInt(match[1], 10) !== 1) throwError(state, "unacceptable YAML version of the document");
		state.directives.push({
			kind: "yaml",
			version: args[0]
		});
	} else if (name === "TAG") {
		if (args.length !== 2) throwError(state, "TAG directive accepts exactly two arguments");
		const [handle, prefix] = args;
		if (!PATTERN_TAG_HANDLE.test(handle)) throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
		if (HAS_OWN.call(state.tagHandlers, handle)) throwError(state, `there is a previously declared suffix for "${handle}" tag handle`);
		if (!PATTERN_TAG_PREFIX.test(prefix)) throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
		state.tagHandlers[handle] = prefix;
		state.directives.push({
			kind: "tag",
			handle,
			prefix
		});
	}
	return true;
}
function readDocument(state) {
	state.directives = [];
	state.tagHandlers = Object.create(null);
	let hasDirectives = false;
	skipSeparationSpace(state, true);
	while (readDirective(state)) {
		hasDirectives = true;
		skipSeparationSpace(state, true);
	}
	let explicitStart = false;
	let explicitEnd = false;
	let allowCompact = true;
	if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 3))) {
		explicitStart = true;
		const markerLine = state.line;
		state.position += 3;
		skipSeparationSpace(state, true);
		allowCompact = state.line > markerLine;
	} else if (hasDirectives) throwError(state, "directives end mark is expected");
	const documentEventIndex = state.events.length;
	if (!explicitStart && state.position === state.lineStart && state.input.charCodeAt(state.position) === 46 && testDocumentSeparator(state)) {
		const markerLine = state.line;
		state.position += 3;
		skipSeparationSpace(state, true);
		if (state.line === markerLine && state.position < state.length) throwError(state, "end of the stream or a document separator is expected");
		return;
	}
	addDocumentEvent(state, explicitStart, false);
	if (!parseNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, allowCompact, allowCompact)) addEmptyScalarEvent(state);
	skipSeparationSpace(state, true);
	if (state.position === state.lineStart && testDocumentSeparator(state)) {
		explicitEnd = state.input.charCodeAt(state.position) === 46;
		if (explicitEnd) {
			const markerLine = state.line;
			state.position += 3;
			skipSeparationSpace(state, true);
			if (state.line === markerLine && state.position < state.length) throwError(state, "end of the stream or a document separator is expected");
		}
	}
	const documentEvent = state.events[documentEventIndex];
	if (documentEvent?.type === EVENT_ID.DOCUMENT) documentEvent.explicitEnd = explicitEnd;
	addPopEvent(state);
	if (!explicitEnd && state.position < state.length && !testDocumentBoundary(state)) throwError(state, "end of the stream or a document separator is expected");
}
/**
* Parses YAML into a flat event stream referencing source text by offsets.
*
* @category Events
*/
function parseEvents(input, options) {
	const nullpos = input.indexOf("\0");
	if (nullpos !== -1) YAMLException.throwAt(input, nullpos, "null byte is not allowed in input", options?.filename);
	const state = {
		...DEFAULT_PARSER_OPTIONS,
		...options,
		input: [input, "\0"].join(""),
		length: input.length,
		position: 0,
		line: 0,
		lineStart: 0,
		lineIndent: 0,
		firstTabInLine: -1,
		depth: 0,
		directives: [],
		tagHandlers: Object.create(null),
		events: []
	};
	while (state.position < state.length) {
		skipByteOrderMark(state);
		skipSeparationSpace(state, true);
		if (state.position >= state.length) break;
		const documentStart = state.position;
		readDocument(state);
		if (state.position === documentStart)
 /* c8 ignore next */
		throwError(state, "can not read a document");
	}
	return state.events;
}
var DEFAULT_LOAD_OPTIONS = {
	...DEFAULT_PARSER_OPTIONS,
	...DEFAULT_CONSTRUCTOR_OPTIONS
};
function loadDocuments(input, options = {}) {
	const opts = {
		...DEFAULT_LOAD_OPTIONS,
		...options
	};
	const source = String(input);
	const PARSER_OPT_KEYS = Object.keys(DEFAULT_PARSER_OPTIONS);
	const CONSTRUCTOR_OPT_KEYS = Object.keys(DEFAULT_CONSTRUCTOR_OPTIONS);
	return constructFromEvents(parseEvents(source, pick(opts, PARSER_OPT_KEYS)), {
		...pick(opts, CONSTRUCTOR_OPT_KEYS),
		source
	});
}
/**
* Parses `string` as a single YAML document. Throws {@link YAMLException} on
* error. This function does not understand multi-document or empty sources; it
* throws an exception on those.
*
* > [!NOTE]
* > 1. When processing untrusted input, see the
* >    [security considerations](../docs/safety.md).
* > 2. All exceptions MUST be caught, not just {@link YAMLException}.
* > 3. The default {@link CORE_SCHEMA} comes without the `!!merge` tag. You can
* >    easily enable it if needed.
* > 4. The default {@link mapTag} is `{}`-object based, with known limitations
* >    (see description). For full compatibility use {@link realMapTag}
* >    instead (it uses native JS `Map`).
*
* @example
* Enable {@link mergeTag} and {@link realMapTag}:
*
* ```javascript
* import { load, CORE_SCHEMA, mergeTag, realMapTag } from 'js-yaml'
*
* try {
*   load(data, { schema: CORE_SCHEMA.withTags(mergeTag, realMapTag) })
* } catch (e) {
*   console.error(e)
* }
* ```
*
* @category Main
*/
function load(input, options) {
	const documents = loadDocuments(input, options);
	if (documents.length === 0) throw new YAMLException("expected a document, but the input is empty");
	if (documents.length === 1) return documents[0];
	throw new YAMLException("expected a single document in the stream, but found more");
}
var INVALID = Symbol("INVALID");
function buildRepresentTypes(schema) {
	const defaultTags = new Set([
		schema.defaultScalarTag,
		schema.defaultSequenceTag,
		schema.defaultMappingTag
	].filter((t) => t !== void 0));
	const implicitScalars = schema.implicitScalarTags;
	const explicitTags = schema.tags.filter((t) => !(t.nodeKind === "scalar" && t.implicit) && !defaultTags.has(t));
	const defaultTagsLast = schema.tags.filter((t) => defaultTags.has(t));
	return [
		...implicitScalars.map((tag) => ({
			tag,
			implicitTag: true
		})),
		...explicitTags.map((tag) => ({
			tag,
			implicitTag: false
		})),
		...defaultTagsLast.map((tag) => ({
			tag,
			implicitTag: true
		}))
	];
}
function matchTag(state, object) {
	for (let index = 0, length = state.representTypes.length; index < length; index += 1) {
		const { tag, implicitTag } = state.representTypes[index];
		if (tag.identify(object)) {
			let tagName;
			if (tag.matchByTagPrefix) tagName = tag.representTagName(object);
			else tagName = tag.tagName;
			return {
				tag,
				tagName,
				implicitTag
			};
		}
	}
	return null;
}
function build(state, object) {
	if (!state.noRefs && object !== null && typeof object === "object") {
		const existing = state.refs.get(object);
		if (existing) {
			if (existing.anchor === void 0) existing.anchor = `ref_${state.refCounter++}`;
			return {
				kind: "alias",
				anchor: existing.anchor
			};
		}
	}
	const matched = matchTag(state, object);
	if (!matched) {
		if (object === void 0) return INVALID;
		if (state.skipInvalid) return INVALID;
		throw new YAMLException(`unacceptable kind of an object to dump ${Object.prototype.toString.call(object)}`);
	}
	const { tag, tagName, implicitTag } = matched;
	const nodeTagName = implicitTag ? tagName : tagNameShort(tagName);
	if (tag.nodeKind === "scalar") return {
		kind: "scalar",
		tag: nodeTagName,
		tagged: !implicitTag,
		style: SCALAR_STYLE.PLAIN,
		value: tag.represent(object)
	};
	if (tag.nodeKind === "sequence") {
		const container = tag.represent(object);
		const node = {
			kind: "sequence",
			tag: nodeTagName,
			tagged: !implicitTag,
			style: COLLECTION_STYLE.BLOCK,
			items: []
		};
		if (!state.noRefs) state.refs.set(object, node);
		for (let index = 0, length = container.length; index < length; index += 1) {
			let item = build(state, container[index]);
			if (item === INVALID && container[index] === void 0) item = build(state, null);
			if (item === INVALID) continue;
			node.items.push(item);
		}
		return node;
	}
	const map = tag.represent(object);
	const node = {
		kind: "mapping",
		tag: nodeTagName,
		tagged: !implicitTag,
		style: COLLECTION_STYLE.BLOCK,
		items: []
	};
	if (!state.noRefs) state.refs.set(object, node);
	for (const [objectKey, objectValue] of map) {
		const key = build(state, objectKey);
		if (key === INVALID) continue;
		const value = build(state, objectValue);
		if (value === INVALID) continue;
		node.items.push({
			key,
			value
		});
	}
	return node;
}
/**
* Convert JS object to AST. A JS value is one YAML document. An unrepresentable
* root becomes an empty document, which the presenter renders as an empty
* string.
*
* @category AST
*/
function jsToAst(input, schema, options = {}) {
	const root = build({
		representTypes: buildRepresentTypes(schema),
		noRefs: options.noRefs ?? false,
		skipInvalid: options.skipInvalid ?? false,
		refs: /* @__PURE__ */ new Map(),
		refCounter: 0
	}, input);
	return [{
		contents: root === INVALID ? null : root,
		directives: []
	}];
}
/**
* Return from a visitor to stop the whole traversal.
*
* @category AST
*/
var VISIT_BREAK = Symbol("visit:break");
/**
* Return from a visitor to skip the current node's children.
*
* @category AST
*/
var VISIT_SKIP = Symbol("visit:skip");
function visitNode(node, visitor, ctx) {
	const control = visitor(node, ctx);
	if (control === VISIT_BREAK) return true;
	if (control === VISIT_SKIP) return false;
	const depth = ctx.depth + 1;
	switch (node.kind) {
		case "sequence":
			for (const item of node.items) if (visitNode(item, visitor, {
				depth,
				parent: node,
				isKey: false
			})) return true;
			break;
		case "mapping": for (const { key, value } of node.items) {
			if (visitNode(key, visitor, {
				depth,
				parent: node,
				isKey: true
			})) return true;
			if (visitNode(value, visitor, {
				depth,
				parent: node,
				isKey: false
			})) return true;
		}
	}
	return false;
}
/**
* Walk every node in the documents, calling {@link Visitor} once per
* node (pre-order).
*
* @category AST
*/
function visit(documents, visitor) {
	for (const doc of documents) if (doc.contents && visitNode(doc.contents, visitor, {
		depth: 0,
		parent: null,
		isKey: false
	})) return;
}
function hasBit(mask, bit) {
	return (mask & 1 << bit) !== 0;
}
/**
* Default scalar styling rules in application order.
* See [Scalar styling](../../docs/scalar_styling.md) for usage details.
*
* @category AST
*/
var DEFAULT_SCALAR_STYLE_RULES = {
	applyQuoteFlowKeysOption,
	doubleQuoteForInvisibles,
	doubleQuoteWhitespaceOnly,
	applyForceQuotesOption,
	tryLongOrMultilineAsBlock,
	forbidRootBlockScalarWithIndentIndicator,
	quoteInvalidPlain,
	fallbackToDoubleQuoted
};
function _preferredQuotedStyle(layout) {
	if (layout.presenterOptions.quoteStyle === "single" && hasBit(layout.allowedStylesMask, SCALAR_STYLE.SINGLE_QUOTED)) return SCALAR_STYLE.SINGLE_QUOTED;
	return SCALAR_STYLE.DOUBLE_QUOTED;
}
function applyQuoteFlowKeysOption(layout) {
	if (!layout.presenterOptions.quoteFlowKeys) return;
	if (!layout.isKey || !layout.flowOnly || layout.style !== SCALAR_STYLE.PLAIN) return;
	layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function doubleQuoteForInvisibles(layout) {
	if (layout.style === SCALAR_STYLE.PLAIN && /[\t\x7F-\xA0\u2028\u2029\uFEFF\uFFFE\uFFFF]/.test(layout.node.value)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function doubleQuoteWhitespaceOnly(layout) {
	if (layout.style === SCALAR_STYLE.PLAIN && /^\s+$/.test(layout.node.value)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function applyForceQuotesOption(layout) {
	if (!layout.presenterOptions.forceQuotes) return;
	if (layout.isKey || layout.style !== SCALAR_STYLE.PLAIN) return;
	if (layout.node.tag !== layout.presenterOptions.schema.defaultScalarTag.tagName) return;
	layout.style = layout.node.value.includes("\n") ? SCALAR_STYLE.DOUBLE_QUOTED : _preferredQuotedStyle(layout);
}
function tryLongOrMultilineAsBlock(layout) {
	if (layout.style !== SCALAR_STYLE.PLAIN || layout.isKey) return;
	const value = layout.node.value;
	const multiline = value.indexOf("\n") !== -1;
	if (!hasBit(layout.allowedStylesMask, SCALAR_STYLE.LITERAL_BLOCK)) {
		if (multiline) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
		return;
	}
	const w = layout.presenterOptions.lineWidth;
	if (w === -1) {
		if (multiline) layout.style = SCALAR_STYLE.LITERAL_BLOCK;
		return;
	}
	const availableWidth = Math.max(Math.min(w, 40), w - layout.shiftOfContent);
	let position = 0;
	let shouldFold = false;
	while (position <= value.length) {
		let lineEnd = value.length;
		const nextLineBreak = value.indexOf("\n", position);
		if (nextLineBreak !== -1) lineEnd = nextLineBreak;
		const line = value.slice(position, lineEnd);
		if (line.length > availableWidth && line[0] !== " " && / [^ \t]/.test(line)) shouldFold = true;
		if (nextLineBreak === -1) break;
		position = nextLineBreak + 1;
	}
	if (shouldFold) layout.style = SCALAR_STYLE.FOLDED_BLOCK;
	else if (multiline) layout.style = SCALAR_STYLE.LITERAL_BLOCK;
}
function forbidRootBlockScalarWithIndentIndicator(layout) {
	if (layout.parent !== null) return;
	if (layout.style !== SCALAR_STYLE.LITERAL_BLOCK && layout.style !== SCALAR_STYLE.FOLDED_BLOCK) return;
	if (/^\n* /.test(layout.node.value)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function quoteInvalidPlain(layout) {
	if (layout.style === SCALAR_STYLE.PLAIN && !hasBit(layout.allowedStylesMask, SCALAR_STYLE.PLAIN)) layout.style = _preferredQuotedStyle(layout);
}
function fallbackToDoubleQuoted(layout) {
	if (!hasBit(layout.allowedStylesMask, layout.style)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function setBit(mask, bit) {
	return mask | 1 << bit;
}
var SRC_C_PRINTABLE = "[\\x09\\x0A\\x0D\\x20-\\x7E\\x85\\xA0-\\uD7FF\\uE000-\\uFFFD\\u{10000}-\\u{10FFFF}]";
var SRC_B_CHAR = "[\\n\\r]";
var SRC_C_BYTE_ORDER_MARK = "\\uFEFF";
var SRC_S_WHITE = "[ \\t]";
var SRC_NB_CHAR = `(?:(?!(?:${SRC_B_CHAR}|${SRC_C_BYTE_ORDER_MARK}))${SRC_C_PRINTABLE})`;
var SRC_NS_CHAR = `(?:(?!${SRC_S_WHITE})${SRC_NB_CHAR})`;
var SRC_NB_JSON = "[\\x09\\x20-\\uD7FF\\uE000-\\uFFFF\\u{10000}-\\u{10FFFF}]";
var SRC_C_INDICATOR = "[-?:,\\[\\]{}#&*!|>'\"%@`]";
var SRC_C_FLOW_INDICATOR = "[,\\[\\]{}]";
var SRC_NS_PLAIN_SAFE_FLOW_OUT = SRC_NS_CHAR;
var SRC_NS_PLAIN_SAFE_FLOW_IN = `(?:(?!${SRC_C_FLOW_INDICATOR})${SRC_NS_CHAR})`;
var SRC_NS_PLAIN_FIRST_FLOW_OUT = `(?:(?:(?!${SRC_C_INDICATOR})${SRC_NS_CHAR})|[?:-](?=${SRC_NS_PLAIN_SAFE_FLOW_OUT}))`;
var SRC_NS_PLAIN_FIRST_FLOW_IN = `(?:(?:(?!${SRC_C_INDICATOR})${SRC_NS_CHAR})|[?:-](?=${SRC_NS_PLAIN_SAFE_FLOW_IN}))`;
var SRC_NS_PLAIN_CHAR_FLOW_OUT = `(?:(?:(?![:#])${SRC_NS_PLAIN_SAFE_FLOW_OUT})|:(?=${SRC_NS_PLAIN_SAFE_FLOW_OUT}))#*`;
var SRC_NS_PLAIN_CHAR_FLOW_IN = `(?:(?:(?![:#])${SRC_NS_PLAIN_SAFE_FLOW_IN})|:(?=${SRC_NS_PLAIN_SAFE_FLOW_IN}))#*`;
var SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT = `(?:${SRC_S_WHITE}*${SRC_NS_PLAIN_CHAR_FLOW_OUT})*`;
var SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN = `(?:${SRC_S_WHITE}*${SRC_NS_PLAIN_CHAR_FLOW_IN})*`;
var SRC_NS_PLAIN_ONE_LINE_FLOW_OUT = `${SRC_NS_PLAIN_FIRST_FLOW_OUT}#*${SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT}`;
var SRC_NS_PLAIN_ONE_LINE_FLOW_IN = `${SRC_NS_PLAIN_FIRST_FLOW_IN}#*${SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN}`;
var SRC_NS_PLAIN_ONE_LINE_BLOCK_KEY = SRC_NS_PLAIN_ONE_LINE_FLOW_OUT;
var SRC_NS_PLAIN_ONE_LINE_FLOW_KEY = SRC_NS_PLAIN_ONE_LINE_FLOW_IN;
var SRC_S_NS_PLAIN_NEXT_LINE_FLOW_OUT = `\\n+${SRC_NS_PLAIN_CHAR_FLOW_OUT}${SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT}`;
var SRC_S_NS_PLAIN_NEXT_LINE_FLOW_IN = `\\n+${SRC_NS_PLAIN_CHAR_FLOW_IN}${SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN}`;
var SRC_NS_PLAIN_MULTI_LINE_FLOW_OUT = `${SRC_NS_PLAIN_ONE_LINE_FLOW_OUT}(?:${SRC_S_NS_PLAIN_NEXT_LINE_FLOW_OUT})*`;
var SRC_NS_PLAIN_MULTI_LINE_FLOW_IN = `${SRC_NS_PLAIN_ONE_LINE_FLOW_IN}(?:${SRC_S_NS_PLAIN_NEXT_LINE_FLOW_IN})*`;
var NS_PLAIN_FLOW_OUT = new RegExp(`^(?:${SRC_NS_PLAIN_MULTI_LINE_FLOW_OUT})$`, "u");
var NS_PLAIN_FLOW_IN = new RegExp(`^(?:${SRC_NS_PLAIN_MULTI_LINE_FLOW_IN})$`, "u");
var NS_PLAIN_BLOCK_KEY = new RegExp(`^(?:${SRC_NS_PLAIN_ONE_LINE_BLOCK_KEY})$`, "u");
var NS_PLAIN_FLOW_KEY = new RegExp(`^(?:${SRC_NS_PLAIN_ONE_LINE_FLOW_KEY})$`, "u");
var NB_SINGLE_ONE_LINE = new RegExp(`^(?:${SRC_NB_JSON})*$`, "u");
var NB_SINGLE_MULTI_LINE = new RegExp(`^(?:${SRC_NB_JSON}|\\n)*$`, "u");
var BLOCK_SCALAR_CONTENT = new RegExp(`^(?:${SRC_NB_CHAR}|\\n)*$`, "u");
var C_FORBIDDEN_FIRST_LINE = /^(?:---|\.\.\.)(?=$|[ \t\n\r])/;
var C_FORBIDDEN_CONTENT = /^(?:---|\.\.\.)(?=$|[ \t\n\r])/m;
function canUsePlain(layout) {
	const str = layout.node.value;
	if (str === "" && !layout.node.tagged && layout.node.tag === layout.presenterOptions.schema.defaultScalarTag.tagName) return false;
	if (str !== "") {
		if (!(layout.isKey ? layout.flowOnly ? NS_PLAIN_FLOW_KEY : NS_PLAIN_BLOCK_KEY : layout.flowOnly ? NS_PLAIN_FLOW_IN : NS_PLAIN_FLOW_OUT).test(str)) return false;
		if (layout.shiftOfFirstLine === 0 && C_FORBIDDEN_FIRST_LINE.test(str)) return false;
		if (layout.shiftOfContent === 0) {
			const firstLineBreak = str.indexOf("\n");
			if (firstLineBreak !== -1) {
				const content = str.slice(firstLineBreak + 1);
				if (C_FORBIDDEN_CONTENT.test(content)) return false;
			}
		}
	}
	const resolvedTag = layout.presenterOptions.schema.checkImplicitScalarTag(str).tagName;
	if (!layout.node.tagged && resolvedTag !== layout.node.tag) return false;
	if (!layout.node.tagged && str === "=" && resolvedTag === layout.presenterOptions.schema.defaultScalarTag.tagName) return false;
	return true;
}
function canUseSingleQuoted(layout) {
	const str = layout.node.value;
	if (!(layout.isKey ? NB_SINGLE_ONE_LINE : NB_SINGLE_MULTI_LINE).test(str)) return false;
	if (/[ \t]\n|\n[ \t]/.test(str)) return false;
	if (!layout.isKey && layout.shiftOfContent === 0) {
		const firstLineBreak = str.indexOf("\n");
		if (firstLineBreak !== -1 && C_FORBIDDEN_CONTENT.test(str.slice(firstLineBreak + 1))) return false;
	}
	return true;
}
function canUseBlock(layout) {
	if (layout.flowOnly || !BLOCK_SCALAR_CONTENT.test(layout.node.value)) return false;
	const contentIndent = layout.shiftOfContent - layout.shiftOfParent;
	if (contentIndent < 1) return false;
	if (contentIndent > 9 && /^\n* /.test(layout.node.value)) return false;
	if (layout.shiftOfContent === 0 && C_FORBIDDEN_CONTENT.test(layout.node.value)) return false;
	return true;
}
function detectAllowedStyles(layout) {
	let mask = setBit(0, SCALAR_STYLE.DOUBLE_QUOTED);
	if (canUsePlain(layout)) mask = setBit(mask, SCALAR_STYLE.PLAIN);
	if (canUseSingleQuoted(layout)) mask = setBit(mask, SCALAR_STYLE.SINGLE_QUOTED);
	if (canUseBlock(layout)) mask = setBit(setBit(mask, SCALAR_STYLE.LITERAL_BLOCK), SCALAR_STYLE.FOLDED_BLOCK);
	layout.allowedStylesMask = mask;
}
function renderScalar(layout) {
	switch (layout.style) {
		case SCALAR_STYLE.PLAIN: return renderPlain(layout);
		case SCALAR_STYLE.SINGLE_QUOTED: return renderSingleQuoted(layout);
		case SCALAR_STYLE.LITERAL_BLOCK: return renderLiteralBlock(layout);
		case SCALAR_STYLE.FOLDED_BLOCK: return renderFoldedBlock(layout);
		case SCALAR_STYLE.DOUBLE_QUOTED: return renderDoubleQuoted(layout);
	}
}
function renderPlain(layout) {
	return encodeFlowBreaks(layout.node.value, layout.shiftOfContent);
}
function renderSingleQuoted(layout) {
	return `'${encodeFlowBreaks(layout.node.value, layout.shiftOfContent).replace(/'/g, "''")}'`;
}
function renderLiteralBlock(layout) {
	const value = layout.node.value;
	return "|" + blockHeader(value, layout.shiftOfParent, layout.shiftOfContent) + dropEndingNewline(indentString(value, layout.shiftOfContent));
}
function renderFoldedBlock(layout) {
	const value = layout.node.value;
	const w = layout.presenterOptions.lineWidth;
	let availableWidth = 1e400;
	if (w !== -1) availableWidth = Math.max(Math.min(w, 40), w - layout.shiftOfContent);
	return ">" + blockHeader(value, layout.shiftOfParent, layout.shiftOfContent) + dropEndingNewline(indentString(foldBlockScalar(value, availableWidth), layout.shiftOfContent));
}
function renderDoubleQuoted(layout) {
	return `"${escapeString(layout.node.value)}"`;
}
function encodeFlowBreaks(string, shiftOfContent) {
	let nextLF = string.indexOf("\n");
	if (nextLF === -1) return string;
	const pad = " ".repeat(shiftOfContent);
	let result = string.slice(0, nextLF);
	const lineRe = /(\n+)([^\n]*)/g;
	lineRe.lastIndex = nextLF;
	let match;
	while (match = lineRe.exec(string)) {
		const breaks = match[1].length;
		const line = match[2];
		result += "\n".repeat(breaks + 1) + pad + line;
	}
	return result;
}
function indentString(string, spaces) {
	const indent = " ".repeat(spaces);
	let position = 0;
	let result = "";
	const length = string.length;
	while (position < length) {
		let line;
		const next = string.indexOf("\n", position);
		if (next === -1) {
			line = string.slice(position);
			position = length;
		} else {
			line = string.slice(position, next + 1);
			position = next + 1;
		}
		if (line.length && line !== "\n") result += indent;
		result += line;
	}
	return result;
}
function needIndentIndicator(string) {
	return /^\n* /.test(string);
}
function blockHeader(string, shiftOfParent, shiftOfContent) {
	const indentIndicator = needIndentIndicator(string) ? String(shiftOfContent - shiftOfParent) : "";
	const clip = string[string.length - 1] === "\n";
	return `${indentIndicator}${clip && (string[string.length - 2] === "\n" || string === "\n") ? "+" : clip ? "" : "-"}\n`;
}
function dropEndingNewline(string) {
	return string[string.length - 1] === "\n" ? string.slice(0, -1) : string;
}
function isMoreIndented(char) {
	return char === " " || char === "	";
}
function foldLine(line, width) {
	if (line === "" || isMoreIndented(line[0])) return line;
	const breakRe = / [^ \t]/g;
	let match;
	let start = 0;
	let end;
	let curr = 0;
	let next = 0;
	let result = "";
	while (match = breakRe.exec(line)) {
		next = match.index;
		if (next - start > width) {
			end = curr > start ? curr : next;
			result += `\n${line.slice(start, end)}`;
			start = end + 1;
		}
		curr = next;
	}
	result += "\n";
	if (line.length - start > width && curr > start) result += `${line.slice(start, curr)}\n${line.slice(curr + 1)}`;
	else result += line.slice(start);
	return result.slice(1);
}
function foldBlockScalar(string, width) {
	const lineRe = /(\n+)([^\n]*)/g;
	let nextLF = string.indexOf("\n");
	if (nextLF === -1) nextLF = string.length;
	lineRe.lastIndex = nextLF;
	let result = foldLine(string.slice(0, nextLF), width);
	let prevMoreIndented = string[0] === "\n" || isMoreIndented(string[0]);
	let moreIndented;
	let match;
	while (match = lineRe.exec(string)) {
		const prefix = match[1];
		const line = match[2];
		moreIndented = line !== "" && isMoreIndented(line[0]);
		result += prefix + (!prevMoreIndented && !moreIndented && line !== "" ? "\n" : "") + foldLine(line, width);
		prevMoreIndented = moreIndented;
	}
	return result;
}
var CHARACTERS_TO_ESCAPE = /["\\\x00-\x1F\x7F-\xA0\u2028\u2029\uD800-\uDFFF\uFEFF\uFFFE\uFFFF]/gu;
function escapeCharacter(character) {
	switch (character) {
		case "\0": return "\\0";
		case "\x07": return "\\a";
		case "\b": return "\\b";
		case "	": return "\\t";
		case "\n": return "\\n";
		case "\v": return "\\v";
		case "\f": return "\\f";
		case "\r": return "\\r";
		case "\x1B": return "\\e";
		case "\"": return "\\\"";
		case "\\": return "\\\\";
		case "": return "\\N";
		case "\xA0": return "\\_";
		case "\u2028": return "\\L";
		case "\u2029": return "\\P";
	}
	const code = character.charCodeAt(0);
	const hex = code.toString(16).toUpperCase();
	if (code <= 255) return `\\x${"0".repeat(2 - hex.length)}${hex}`;
	return `\\u${"0".repeat(4 - hex.length)}${hex}`;
}
function escapeString(string) {
	return string.replace(CHARACTERS_TO_ESCAPE, escapeCharacter);
}
var CHAR_LINE_FEED = 10;
var DEFAULT_PRESENTER_OPTIONS = {
	indent: 2,
	seqNoIndent: false,
	seqInlineFirst: true,
	lineWidth: 80,
	flowBracketPadding: false,
	flowSkipCommaSpace: false,
	flowSkipColonSpace: false,
	quoteFlowKeys: false,
	quoteStyle: "single",
	forceQuotes: false,
	scalarStyleRules: Object.keys(DEFAULT_SCALAR_STYLE_RULES).map((name) => Reflect.get(DEFAULT_SCALAR_STYLE_RULES, name)),
	tagBeforeAnchor: false
};
function nodeTagShort(node) {
	return node.tagged ? node.tag : tagNameShort(node.tag);
}
function createPresenterState(options) {
	const opts = {
		...DEFAULT_PRESENTER_OPTIONS,
		...options
	};
	if (opts.flowSkipColonSpace) opts.quoteFlowKeys = true;
	return {
		...opts,
		defaultScalarTagName: opts.schema.defaultScalarTag.tagName,
		openEnded: false
	};
}
function generateNextLine(state, level) {
	return `\n${" ".repeat(state.indent * level)}`;
}
function scalarLayout(state, node, parent, level, isKey, flowOnly) {
	return {
		node,
		parent,
		level,
		isKey,
		flowOnly,
		shiftOfParent: level === 0 ? -1 : state.indent * (level - 1),
		shiftOfContent: state.indent * Math.max(1, level),
		shiftOfFirstLine: isKey && !flowOnly ? state.indent * (level - 1) : level === 0 ? 0 : state.indent * level,
		presenterOptions: state,
		allowedStylesMask: 0,
		style: node.style
	};
}
function writeFlowSequence(state, level, node) {
	let result = "";
	for (let index = 0, length = node.items.length; index < length; index += 1) {
		const item = writeNode(state, level, node.items[index], node, {}).text;
		if (index > 0) result += `,${!state.flowSkipCommaSpace ? " " : ""}`;
		result += item;
	}
	const pad = state.flowBracketPadding && node.items.length > 0 ? " " : "";
	return `[${pad}${result}${pad}]`;
}
function writeBlockSequence(state, level, node, compact) {
	let result = "";
	for (let index = 0, length = node.items.length; index < length; index += 1) {
		const item = writeNode(state, level + 1, node.items[index], node, {
			block: true,
			compact: state.seqInlineFirst,
			isblockseq: true
		}).text;
		if (!compact || result !== "") result += generateNextLine(state, level);
		if (item === "" || CHAR_LINE_FEED === item.charCodeAt(0)) result += "-";
		else result += "- ";
		result += item;
	}
	return result;
}
function writeFlowMapping(state, level, node) {
	let result = "";
	for (const { key, value } of node.items) {
		let pairBuffer = "";
		if (result !== "") pairBuffer += `,${!state.flowSkipCommaSpace ? " " : ""}`;
		const keyRender = writeNode(state, level, key, node, { iskey: true });
		const keyText = keyRender.text;
		const valueText = writeNode(state, level, value, node, {}).text;
		const sep = state.flowSkipColonSpace || valueText === "" ? "" : " ";
		const keyIsBareProps = key.kind === "scalar" && keyRender.noBody && (key.tagged || key.anchor !== void 0);
		const keyColonSep = key.kind === "alias" || keyIsBareProps ? " " : "";
		pairBuffer += `${keyText}${keyColonSep}:${sep}${valueText}`;
		result += pairBuffer;
	}
	const pad = state.flowBracketPadding && result !== "" ? " " : "";
	return `{${pad}${result}${pad}}`;
}
function writeBlockMapping(state, level, node, compact) {
	let result = "";
	for (let index = 0, length = node.items.length; index < length; index += 1) {
		let pairBuffer = "";
		if (!compact || result !== "") pairBuffer += generateNextLine(state, level);
		const { key, value } = node.items[index];
		const keyIsBlock = (key.kind === "mapping" || key.kind === "sequence") && key.style === COLLECTION_STYLE.BLOCK && key.items.length !== 0 || key.kind === "scalar" && (key.style === SCALAR_STYLE.LITERAL_BLOCK || key.style === SCALAR_STYLE.FOLDED_BLOCK);
		const keyRender = keyIsBlock ? writeNode(state, level + 1, key, node, {
			block: true,
			compact: true,
			isblockseq: !cannotBeCompact(state, key, level + 1)
		}) : writeNode(state, level + 1, key, node, {
			block: true,
			compact: true,
			iskey: true
		});
		const keyText = keyRender.text;
		const keyHasLineBreak = key.kind === "scalar" && key.value.indexOf("\n") !== -1;
		const keyIsTooLong = keyText.length > 1024 && /^[\s\S]{1025}/u.test(keyText);
		const explicitPair = keyIsBlock || keyHasLineBreak || keyIsTooLong;
		if (explicitPair) {
			if (keyText && CHAR_LINE_FEED === keyText.charCodeAt(0)) pairBuffer += "?";
			else pairBuffer += "? ";
		}
		pairBuffer += keyText;
		if (explicitPair) pairBuffer += generateNextLine(state, level);
		const valueText = writeNode(state, level + 1, value, node, {
			block: true,
			compact: explicitPair,
			isblockseq: explicitPair && !cannotBeCompact(state, value, level + 1)
		}).text;
		const keyIsBareProps = key.kind === "scalar" && keyRender.noBody && (key.tagged || key.anchor !== void 0);
		const keyColonSep = !explicitPair && (key.kind === "alias" || keyIsBareProps) ? " " : "";
		if (valueText === "" || CHAR_LINE_FEED === valueText.charCodeAt(0)) pairBuffer += `${keyColonSep}:`;
		else pairBuffer += `${keyColonSep}: `;
		pairBuffer += valueText;
		result += pairBuffer;
	}
	return result;
}
function cannotBeCompact(state, node, level) {
	if (node.kind === "alias") return true;
	return node.tagged || node.anchor !== void 0 || state.indent < 2 && level > 0;
}
function writeNode(state, level, node, parent, ctx) {
	if (node.kind === "alias") {
		state.openEnded = false;
		return {
			text: `*${node.anchor}`,
			noBody: false
		};
	}
	const { block = false, iskey = false, isblockseq = false } = ctx;
	let compact = ctx.compact ?? false;
	const hasAnchor = node.anchor !== void 0;
	if (cannotBeCompact(state, node, level)) compact = false;
	let body;
	let shouldPrintTag = node.tagged;
	const useBlockCollection = block && (node.kind === "mapping" || node.kind === "sequence") && node.style === COLLECTION_STYLE.BLOCK && node.items.length !== 0;
	if (node.kind === "mapping") {
		if (useBlockCollection) body = writeBlockMapping(state, level, node, compact);
		else body = writeFlowMapping(state, level, node);
	} else if (node.kind === "sequence") {
		if (useBlockCollection) {
			if (state.seqNoIndent && !isblockseq && level > 0) body = writeBlockSequence(state, level - 1, node, compact);
			else body = writeBlockSequence(state, level, node, compact);
		} else body = writeFlowSequence(state, level, node);
	} else {
		const layout = scalarLayout(state, node, parent, level, iskey, !block);
		detectAllowedStyles(layout);
		for (const rule of state.scalarStyleRules) rule(layout);
		body = renderScalar(layout);
		state.openEnded = (layout.style === SCALAR_STYLE.LITERAL_BLOCK || layout.style === SCALAR_STYLE.FOLDED_BLOCK) && (node.value === "\n" || node.value.endsWith("\n\n"));
		shouldPrintTag = node.tagged || body === "" && layout.flowOnly && parent?.kind === "sequence" && !hasAnchor || layout.style !== SCALAR_STYLE.PLAIN && node.tag !== state.defaultScalarTagName;
	}
	if ((node.kind === "mapping" || node.kind === "sequence") && !useBlockCollection) state.openEnded = false;
	if (useBlockCollection && compact && level > 0 && state.indent > 2) body = `${" ".repeat(state.indent - 2)}${body}`;
	const noBody = body === "";
	let text = body;
	if (shouldPrintTag || hasAnchor) {
		const props = [];
		const tag = shouldPrintTag ? nodeTagShort(node) : null;
		const anchor = hasAnchor ? `&${node.anchor}` : null;
		if (state.tagBeforeAnchor) {
			if (tag !== null) props.push(tag);
			if (anchor !== null) props.push(anchor);
		} else {
			if (anchor !== null) props.push(anchor);
			if (tag !== null) props.push(tag);
		}
		const sep = body === "" || body.charCodeAt(0) === CHAR_LINE_FEED ? "" : " ";
		text = `${props.join(" ")}${sep}${body}`;
	}
	return {
		text,
		noBody
	};
}
function rootStartsOwnLine(node) {
	return (node.kind === "sequence" || node.kind === "mapping") && node.style === COLLECTION_STYLE.BLOCK && node.items.length !== 0 && !node.tagged && node.anchor === void 0;
}
function writeDocumentDirectives(doc) {
	let result = "";
	for (const directive of doc.directives) {
		if (directive.kind === "yaml") {
			result += `%YAML ${directive.version}\n`;
			continue;
		}
		const { handle, prefix } = directive;
		result += `%TAG ${handle} ${prefix}\n`;
	}
	return result;
}
/**
* Build YAML from AST.
*
* @category AST
*/
function present(documents, options) {
	const state = createPresenterState(options);
	let result = "";
	let previousEnded = false;
	for (let index = 0; index < documents.length; index += 1) {
		const doc = documents[index];
		state.openEnded = false;
		const directives = writeDocumentDirectives(doc);
		const hasDirectives = directives !== "";
		const marker = doc.explicitStart || hasDirectives || index > 0 && !previousEnded;
		result += directives;
		if (doc.contents === null) {
			if (marker) result += "---\n";
		} else if (marker) {
			const body = writeNode(state, 0, doc.contents, null, {
				block: true,
				compact: true
			}).text;
			const sep = body === "" ? "" : hasDirectives || rootStartsOwnLine(doc.contents) ? "\n" : " ";
			result += `---${sep}${body}\n`;
		} else result += writeNode(state, 0, doc.contents, null, {
			block: true,
			compact: true
		}).text + "\n";
		previousEnded = doc.explicitEnd || state.openEnded;
		if (previousEnded) result += "...\n";
	}
	return result;
}
var DEFAULT_DUMP_OPTIONS = {
	...DEFAULT_PRESENTER_OPTIONS,
	schema: DUMP_SCHEMA,
	skipInvalid: false,
	noRefs: false,
	flowLevel: -1,
	sortKeys: false,
	transform: () => {}
};
function defaultCompareFn(a, b) {
	const x = String(a);
	const y = String(b);
	if (x < y) return -1;
	if (x > y) return 1;
	return 0;
}
function sortMappingKeys(documents, compareFn) {
	for (const doc of documents) {
		const anchors = /* @__PURE__ */ new Map();
		visit([doc], (node) => {
			if (node.kind !== "alias" && node.anchor !== void 0) anchors.set(node.anchor, node);
			if (node.kind !== "mapping") return;
			node.items.sort((a, b) => compareFn(a.key.kind === "scalar" ? a.key.value : "", b.key.kind === "scalar" ? b.key.value : ""));
		});
		if (anchors.size === 0) continue;
		function placeAnchors(node) {
			if (node.anchor !== void 0) {
				const target = anchors.get(node.anchor);
				if (!target) return {
					kind: "alias",
					anchor: node.anchor
				};
				anchors.delete(node.anchor);
				node = target;
			}
			if (node.kind === "sequence") for (let i = 0; i < node.items.length; i++) node.items[i] = placeAnchors(node.items[i]);
			else if (node.kind === "mapping") for (const item of node.items) {
				item.key = placeAnchors(item.key);
				item.value = placeAnchors(item.value);
			}
			return node;
		}
		if (doc.contents) doc.contents = placeAnchors(doc.contents);
	}
}
/**
* Serializes JS object as a YAML document. By default it can dump every
* supported YAML type, so it throws an exception if you try to dump regexps or
* functions. However, you can disable exceptions by setting the
* {@link DumpOptions.skipInvalid} option to `true`.
*
* @category Main
*/
function dump(input, options = {}) {
	const opts = {
		...DEFAULT_DUMP_OPTIONS,
		...options
	};
	const documents = jsToAst(input, opts.schema, {
		noRefs: opts.noRefs,
		skipInvalid: opts.skipInvalid
	});
	if (opts.sortKeys) sortMappingKeys(documents, opts.sortKeys === true ? defaultCompareFn : opts.sortKeys);
	if (opts.flowLevel >= 0) visit(documents, (node, ctx) => {
		if (ctx.depth < opts.flowLevel) return;
		if (node.kind === "sequence" || node.kind === "mapping") node.style = COLLECTION_STYLE.FLOW;
		return VISIT_SKIP;
	});
	opts.transform(documents);
	return present(documents, {
		...pick(opts, Object.keys(DEFAULT_PRESENTER_OPTIONS)),
		schema: opts.schema
	});
}
EVENT_ID.DOCUMENT;
EVENT_ID.SEQUENCE;
EVENT_ID.MAPPING;
EVENT_ID.SCALAR;
EVENT_ID.ALIAS;
EVENT_ID.POP;
SCALAR_STYLE.PLAIN;
SCALAR_STYLE.SINGLE_QUOTED;
SCALAR_STYLE.DOUBLE_QUOTED;
SCALAR_STYLE.LITERAL_BLOCK;
SCALAR_STYLE.FOLDED_BLOCK;
COLLECTION_STYLE.BLOCK;
COLLECTION_STYLE.FLOW;
CHOMPING_MODE.CLIP;
CHOMPING_MODE.STRIP;
CHOMPING_MODE.KEEP;
const DEFAULT_CONFIG = {
	lang: void 0,
	message: void 0,
	abortEarly: void 0,
	abortPipeEarly: void 0
};
/**
* Returns the global configuration.
*
* @param config The config to merge.
*
* @returns The configuration.
*/
/* @__NO_SIDE_EFFECTS__ */
function getGlobalConfig(config$1) {
	if (!config$1) return DEFAULT_CONFIG;
	return {
		lang: config$1?.lang ?? void 0,
		message: config$1?.message,
		abortEarly: config$1?.abortEarly ?? void 0,
		abortPipeEarly: config$1?.abortPipeEarly ?? void 0
	};
}
/**
* Stringifies an unknown input to a literal or type string.
*
* @param input The unknown input.
*
* @returns A literal or type string.
*
* @internal
*/
/* @__NO_SIDE_EFFECTS__ */
function _stringify(input) {
	const type = typeof input;
	if (type === "string") return `"${input}"`;
	if (type === "number" || type === "bigint" || type === "boolean") return `${input}`;
	if (type === "object" || type === "function") return (input && Object.getPrototypeOf(input)?.constructor?.name) ?? "null";
	return type;
}
/**
* Adds an issue to the dataset.
*
* @param context The issue context.
* @param label The issue label.
* @param dataset The input dataset.
* @param config The configuration.
* @param other The optional props.
*
* @internal
*/
function _addIssue(context, label, dataset, config$1, other) {
	const input = other && "input" in other ? other.input : dataset.value;
	const expected = other?.expected ?? context.expects ?? null;
	const received = other?.received ?? /* @__PURE__ */ _stringify(input);
	const issue = {
		kind: context.kind,
		type: context.type,
		input,
		expected,
		received,
		message: `Invalid ${label}: ${expected ? `Expected ${expected} but r` : "R"}eceived ${received}`,
		requirement: context.requirement,
		path: other?.path,
		issues: other?.issues,
		lang: config$1.lang,
		abortEarly: config$1.abortEarly,
		abortPipeEarly: config$1.abortPipeEarly
	};
	const isSchema = context.kind === "schema";
	const message$1 = other?.message ?? context.message ?? (context.reference, issue.lang, void 0) ?? (isSchema ? (issue.lang, void 0) : null) ?? config$1.message ?? (issue.lang, void 0);
	if (message$1 !== void 0) issue.message = typeof message$1 === "function" ? message$1(issue) : message$1;
	if (isSchema) dataset.typed = false;
	if (dataset.issues) dataset.issues.push(issue);
	else dataset.issues = [issue];
}
/**
* Compares two values using the SameValueZero algorithm, which treats `NaN`
* as equal to itself unlike `===`.
*
* @param value1 The first value.
* @param value2 The second value.
*
* @returns Whether the values are equal.
*
* @internal
*/
/* @__NO_SIDE_EFFECTS__ */
function _isSameValueZero(value1, value2) {
	return value1 === value2 || Number.isNaN(value1) && Number.isNaN(value2);
}
/**
* Joins multiple `expects` values with the given separator.
*
* @param values The `expects` values.
* @param separator The separator.
*
* @returns The joined `expects` property.
*
* @internal
*/
/* @__NO_SIDE_EFFECTS__ */
function _joinExpects(values$1, separator) {
	const list = [...new Set(values$1)];
	if (list.length > 1) return `(${list.join(` ${separator} `)})`;
	return list[0] ?? "never";
}
/**
* Eagerly creates and attaches the Standard Schema properties of a schema.
*
* Hint: The contextual `this` type includes the standard properties that are
* attached before the schema is returned.
*
* @param schema The schema to attach standard properties to.
*
* @returns The schema with standard properties attached.
*
* @internal
*/
function _standardSchema(schema) {
	schema["~standard"] = {
		version: 1,
		vendor: "valibot",
		validate: (value$1) => schema["~run"]({ value: value$1 }, /* @__PURE__ */ getGlobalConfig())
	};
	return schema;
}
const ABORT_EARLY_CONFIG = { abortEarly: true };
/**
* Returns the fallback value of the schema.
*
* @param schema The schema to get it from.
* @param dataset The output dataset if available.
* @param config The config if available.
*
* @returns The fallback value.
*/
/* @__NO_SIDE_EFFECTS__ */
function getFallback(schema, dataset, config$1) {
	return typeof schema.fallback === "function" ? schema.fallback(dataset, config$1) : schema.fallback;
}
/**
* Returns the default value of the schema.
*
* @param schema The schema to get it from.
* @param dataset The input dataset if available.
* @param config The config if available.
*
* @returns The default value.
*/
/* @__NO_SIDE_EFFECTS__ */
function getDefault(schema, dataset, config$1) {
	return typeof schema.default === "function" ? schema.default(dataset, config$1) : schema.default;
}
/* @__NO_SIDE_EFFECTS__ */
function array(item, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "array",
		reference: array,
		expects: "Array",
		async: false,
		item,
		message: message$1,
		"~run"(dataset, config$1) {
			const input = dataset.value;
			if (Array.isArray(input)) {
				dataset.typed = true;
				dataset.value = [];
				for (let key = 0; key < input.length; key++) {
					const value$1 = input[key];
					const itemDataset = this.item["~run"]({ value: value$1 }, config$1);
					if (itemDataset.issues) {
						const pathItem = {
							type: "array",
							origin: "value",
							input,
							key,
							value: value$1
						};
						for (const issue of itemDataset.issues) {
							if (issue.path) issue.path.unshift(pathItem);
							else issue.path = [pathItem];
							dataset.issues?.push(issue);
						}
						if (!dataset.issues) dataset.issues = itemDataset.issues;
						if (config$1.abortEarly) {
							dataset.typed = false;
							break;
						}
					}
					if (!itemDataset.typed) dataset.typed = false;
					dataset.value.push(itemDataset.value);
				}
			} else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function boolean(message$1) {
	return _standardSchema({
		kind: "schema",
		type: "boolean",
		reference: boolean,
		expects: "boolean",
		async: false,
		message: message$1,
		"~run"(dataset, config$1) {
			if (typeof dataset.value === "boolean") dataset.typed = true;
			else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function literal(literal_, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "literal",
		reference: literal,
		expects: /* @__PURE__ */ _stringify(literal_),
		async: false,
		literal: literal_,
		message: message$1,
		"~run"(dataset, config$1) {
			if (/* @__PURE__ */ _isSameValueZero(dataset.value, this.literal)) dataset.typed = true;
			else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function number(message$1) {
	return _standardSchema({
		kind: "schema",
		type: "number",
		reference: number,
		expects: "number",
		async: false,
		message: message$1,
		"~run"(dataset, config$1) {
			if (typeof dataset.value === "number" && !isNaN(dataset.value)) dataset.typed = true;
			else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function object(entries$1, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "object",
		reference: object,
		expects: "Object",
		async: false,
		entries: entries$1,
		message: message$1,
		"~run"(dataset, config$1) {
			const input = dataset.value;
			if (input && typeof input === "object") {
				dataset.typed = true;
				dataset.value = {};
				for (const key in this.entries) {
					const valueSchema = this.entries[key];
					const isKeyPresent = key in input;
					if (isKeyPresent || (valueSchema.type === "exact_optional" || valueSchema.type === "optional" || valueSchema.type === "nullish") && valueSchema.default !== void 0) {
						const value$1 = isKeyPresent ? input[key] : /* @__PURE__ */ getDefault(valueSchema);
						const valueDataset = valueSchema["~run"]({ value: value$1 }, config$1);
						if (valueDataset.issues) {
							const pathItem = {
								type: "object",
								origin: "value",
								input,
								key,
								value: value$1
							};
							for (const issue of valueDataset.issues) {
								if (issue.path) issue.path.unshift(pathItem);
								else issue.path = [pathItem];
								dataset.issues?.push(issue);
							}
							if (!dataset.issues) dataset.issues = valueDataset.issues;
							if (config$1.abortEarly) {
								dataset.typed = false;
								break;
							}
						}
						if (!valueDataset.typed) dataset.typed = false;
						dataset.value[key] = valueDataset.value;
					} else if (valueSchema.fallback !== void 0) dataset.value[key] = /* @__PURE__ */ getFallback(valueSchema);
					else if (valueSchema.type !== "exact_optional" && valueSchema.type !== "optional" && valueSchema.type !== "nullish") {
						_addIssue(this, "key", dataset, config$1, {
							input: void 0,
							expected: `"${key}"`,
							path: [{
								type: "object",
								origin: "key",
								input,
								key,
								value: input[key]
							}]
						});
						if (config$1.abortEarly) break;
					}
				}
			} else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function optional(wrapped, default_) {
	return _standardSchema({
		kind: "schema",
		type: "optional",
		reference: optional,
		expects: `(${wrapped.expects} | undefined)`,
		async: false,
		wrapped,
		default: default_,
		"~run"(dataset, config$1) {
			if (dataset.value === void 0) {
				if (this.default !== void 0) dataset.value = /* @__PURE__ */ getDefault(this, dataset, config$1);
				if (dataset.value === void 0) {
					dataset.typed = true;
					return dataset;
				}
			}
			return this.wrapped["~run"](dataset, config$1);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function string(message$1) {
	return _standardSchema({
		kind: "schema",
		type: "string",
		reference: string,
		expects: "string",
		async: false,
		message: message$1,
		"~run"(dataset, config$1) {
			if (typeof dataset.value === "string") dataset.typed = true;
			else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/**
* Returns the sub issues of the provided datasets for the union issue.
*
* @param datasets The datasets.
*
* @returns The sub issues.
*
* @internal
*/
/* @__NO_SIDE_EFFECTS__ */
function _subIssues(datasets) {
	let issues;
	if (datasets) for (const dataset of datasets) if (issues) for (const issue of dataset.issues) issues.push(issue);
	else issues = dataset.issues;
	return issues;
}
/* @__NO_SIDE_EFFECTS__ */
function union(options, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "union",
		reference: union,
		expects: /* @__PURE__ */ _joinExpects(options.map((option) => option.expects), "|"),
		async: false,
		options,
		message: message$1,
		"~run"(dataset, config$1) {
			let validDataset;
			let typedDatasets;
			let untypedDatasets;
			for (const schema of this.options) {
				const optionDataset = schema["~run"]({ value: dataset.value }, config$1);
				if (optionDataset.typed) if (optionDataset.issues) if (typedDatasets) typedDatasets.push(optionDataset);
				else typedDatasets = [optionDataset];
				else {
					validDataset = optionDataset;
					break;
				}
				else if (untypedDatasets) untypedDatasets.push(optionDataset);
				else untypedDatasets = [optionDataset];
			}
			if (validDataset) return validDataset;
			if (typedDatasets) {
				if (typedDatasets.length === 1) return typedDatasets[0];
				_addIssue(this, "type", dataset, config$1, { issues: /* @__PURE__ */ _subIssues(typedDatasets) });
				dataset.typed = true;
			} else if (untypedDatasets?.length === 1) return untypedDatasets[0];
			else _addIssue(this, "type", dataset, config$1, { issues: /* @__PURE__ */ _subIssues(untypedDatasets) });
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function variant(key, options, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "variant",
		reference: variant,
		expects: "Object",
		async: false,
		key,
		options,
		message: message$1,
		"~run"(dataset, config$1) {
			const input = dataset.value;
			if (input && typeof input === "object") {
				let outputDataset;
				let maxDiscriminatorPriority = 0;
				let invalidDiscriminatorKey = this.key;
				let expectedDiscriminators = [];
				const parseOptions = (variant$1, allKeys) => {
					for (const schema of variant$1.options) {
						if (schema.type === "variant") parseOptions(schema, new Set(allKeys).add(schema.key));
						else {
							let keysAreValid = true;
							let currentPriority = 0;
							for (const currentKey of allKeys) {
								const discriminatorSchema = schema.entries[currentKey];
								if (currentKey in input ? discriminatorSchema["~run"]({
									typed: false,
									value: input[currentKey]
								}, ABORT_EARLY_CONFIG).issues : discriminatorSchema.type !== "exact_optional" && discriminatorSchema.type !== "optional" && discriminatorSchema.type !== "nullish") {
									keysAreValid = false;
									if (invalidDiscriminatorKey !== currentKey && (maxDiscriminatorPriority < currentPriority || maxDiscriminatorPriority === currentPriority && currentKey in input && !(invalidDiscriminatorKey in input))) {
										maxDiscriminatorPriority = currentPriority;
										invalidDiscriminatorKey = currentKey;
										expectedDiscriminators = [];
									}
									if (invalidDiscriminatorKey === currentKey) expectedDiscriminators.push(schema.entries[currentKey].expects);
									break;
								}
								currentPriority++;
							}
							if (keysAreValid) {
								const optionDataset = schema["~run"]({ value: input }, config$1);
								if (!outputDataset || !outputDataset.typed && optionDataset.typed) outputDataset = optionDataset;
							}
						}
						if (outputDataset && !outputDataset.issues) break;
					}
				};
				parseOptions(this, /* @__PURE__ */ new Set([this.key]));
				if (outputDataset) return outputDataset;
				_addIssue(this, "type", dataset, config$1, {
					input: input[invalidDiscriminatorKey],
					expected: /* @__PURE__ */ _joinExpects(expectedDiscriminators, "|"),
					path: [{
						type: "object",
						origin: "value",
						input,
						key: invalidDiscriminatorKey,
						value: input[invalidDiscriminatorKey]
					}]
				});
			} else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/**
* Parses an unknown input based on a schema.
*
* @param schema The schema to be used.
* @param input The input to be parsed.
* @param config The parse configuration.
*
* @returns The parse result.
*/
/* @__NO_SIDE_EFFECTS__ */
function safeParse(schema, input, config$1) {
	const dataset = schema["~run"]({ value: input }, /* @__PURE__ */ getGlobalConfig(config$1));
	return {
		typed: dataset.typed,
		success: !dataset.issues,
		output: dataset.value,
		issues: dataset.issues
	};
}
// src/helper/issue-tyepe/issue-tyepe.ts
const validationsSchema = /* @__PURE__ */ object({ required: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()) });
const issueFormElementSchema = /* @__PURE__ */ variant("type", [
	/* @__PURE__ */ object({
		type: /* @__PURE__ */ literal("markdown"),
		attributes: /* @__PURE__ */ object({ value: /* @__PURE__ */ string() })
	}),
	/* @__PURE__ */ object({
		type: /* @__PURE__ */ literal("input"),
		id: /* @__PURE__ */ string(),
		attributes: /* @__PURE__ */ object({
			label: /* @__PURE__ */ string(),
			description: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			placeholder: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			value: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		validations: /* @__PURE__ */ optional(validationsSchema)
	}),
	/* @__PURE__ */ object({
		type: /* @__PURE__ */ literal("textarea"),
		id: /* @__PURE__ */ string(),
		attributes: /* @__PURE__ */ object({
			label: /* @__PURE__ */ string(),
			description: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			placeholder: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			value: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			render: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		validations: /* @__PURE__ */ optional(validationsSchema)
	}),
	/* @__PURE__ */ object({
		type: /* @__PURE__ */ literal("dropdown"),
		id: /* @__PURE__ */ string(),
		attributes: /* @__PURE__ */ object({
			label: /* @__PURE__ */ string(),
			description: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			multiple: /* @__PURE__ */ optional(/* @__PURE__ */ boolean()),
			options: /* @__PURE__ */ array(/* @__PURE__ */ string()),
			default: /* @__PURE__ */ optional(/* @__PURE__ */ number())
		}),
		validations: /* @__PURE__ */ optional(validationsSchema)
	}),
	/* @__PURE__ */ object({
		type: /* @__PURE__ */ literal("checkboxes"),
		id: /* @__PURE__ */ string(),
		attributes: /* @__PURE__ */ object({
			label: /* @__PURE__ */ string(),
			description: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
			options: /* @__PURE__ */ array(/* @__PURE__ */ object({
				label: /* @__PURE__ */ string(),
				required: /* @__PURE__ */ optional(/* @__PURE__ */ boolean())
			}))
		}),
		validations: /* @__PURE__ */ optional(validationsSchema)
	}),
	/* @__PURE__ */ object({
		type: /* @__PURE__ */ literal("upload"),
		id: /* @__PURE__ */ string(),
		attributes: /* @__PURE__ */ object({
			label: /* @__PURE__ */ string(),
			description: /* @__PURE__ */ optional(/* @__PURE__ */ string())
		}),
		validations: /* @__PURE__ */ optional(validationsSchema)
	})
]);
const stringListSchema = /* @__PURE__ */ union([/* @__PURE__ */ array(/* @__PURE__ */ string()), /* @__PURE__ */ string()]);
const issueTemplateSchema = /* @__PURE__ */ object({
	name: /* @__PURE__ */ string(),
	description: /* @__PURE__ */ string(),
	title: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
	labels: /* @__PURE__ */ optional(stringListSchema),
	projects: /* @__PURE__ */ optional(stringListSchema),
	assignees: /* @__PURE__ */ optional(stringListSchema),
	type: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
	body: /* @__PURE__ */ array(issueFormElementSchema)
});
// src/helper/yml/yml.ts
function ymlParse(files) {
	const issueTemplateDir = join(process.cwd(), ".github", "ISSUE_TEMPLATE");
	return files.map((file) => {
		const filePath = join(issueTemplateDir, file);
		const parsedYaml = load(readFileSync(filePath, "utf8"));
		const result = /* @__PURE__ */ safeParse(issueTemplateSchema, parsedYaml);
		if (!result.success) throw new Error(`Invalid issue template: ${file}`);
		return {
			fileName: file,
			name: result.output.name,
			contents: result.output
		};
	});
}
// src/command/create/create.ts
async function selectTemplate(templates) {
	return await selectPrompts({
		message: "Select an issue template",
		options: templates.map((tmp) => ({
			title: `${tmp.name} (${tmp.fileName})`,
			value: tmp.fileName
		})),
		cancelMessage: "No template selected. Canceled.",
		errorMessage: "Failed to select an issue template"
	});
}
// src/helper/checkboxes-parser/checkboxes-parser.ts
function parseCheckboxesValue({ items, selectedItems, title }) {
	const selectedItemSet = new Set(selectedItems);
	return {
		title,
		contents: `${items.map((item) => `- [${selectedItemSet.has(item) ? "x" : " "}] ${item}`).join("\n")}\n`
	};
}
// src/helper/textarea-editor/textarea-editor.ts
const COMMENT_START = "<!-- gh-issue:";
const COMMENT_END = "-->";
function createHiddenFilePath() {
	return join(tmpdir(), `.gh-issue-${randomUUID()}.md`);
}
function createEditorTemplate({ title, description, initialValue }) {
	const commentLines = [
		title ? `${COMMENT_START} Title: ${title} ${COMMENT_END}` : `${COMMENT_START} Title: Enter content below ${COMMENT_END}`,
		description ? `${COMMENT_START} Details: ${description} ${COMMENT_END}` : `${COMMENT_START} Details: The guide comments at the top are not included ${COMMENT_END}`,
		`${COMMENT_START} Write your content below this line. ${COMMENT_END}\n`,
		""
	];
	if (initialValue.length === 0) return commentLines.join("\n");
	return `${commentLines.join("\n")}${initialValue}`;
}
function stripCommentLines(content) {
	return content.replace(/^(?:<!-- gh-issue:[\s\S]*?-->\s*)+/, "").trim();
}
function openVim(filePath) {
	const result = spawnSync("vim", [filePath], { stdio: "inherit" });
	if (result.error) throw result.error;
	if (result.status !== 0) throw new Error(`vim exited with status ${result.status ?? "unknown"}`);
}
async function editTextareaWithVim({ initialValue = "", title, description }) {
	const filePath = createHiddenFilePath();
	try {
		const writeResult = await checkPromiseVoid({
			fn: async () => {
				await writeFile(filePath, createEditorTemplate({
					title,
					description,
					initialValue
				}), { flag: "wx" });
			},
			err: (error) => createErr(error)
		});
		if (isErr(writeResult)) return createErr(writeResult.err);
		const checkResult = checkResultVoid({
			fn: () => openVim(filePath),
			err: (error) => createErr(error)
		});
		if (isErr(checkResult)) return createErr(checkResult.err);
		const readResult = await checkPromiseReturn({
			fn: async () => await readFile(filePath, "utf8"),
			err: (error) => createErr(error)
		});
		if (isErr(readResult)) return readResult;
		return createOk(stripCommentLines(readResult.value));
	} finally {
		await unlink(filePath).catch(() => void 0);
	}
}
// src/helper/textarea-options/textarea-options.ts
const requiredTextareaEditorModeOptions = [{
	title: "Open in vim",
	value: "vim",
	hint: "Edit the template in a temporary hidden file",
	selected: true
}, {
	title: "Enter with multiline",
	value: "direct",
	hint: "Edit the template in the current prompt"
}];
function resolveTextareaEditorMode(options) {
	if (options?.vim === true) return createSome("vim");
	if (options?.vim === false || options?.direct === true) return createSome("direct");
	return createNone();
}
// src/helper/create-contents/create-contents.ts
async function createContents(tmpBody, options) {
	switch (tmpBody.type) {
		case "markdown":
			log.message((0, import_picocolors.cyan)(tmpBody.attributes.value));
			return createOk(createNone());
		case "input": {
			log.message(`${(0, import_picocolors.bold)((0, import_picocolors.cyan)(tmpBody.attributes.label))} ${tmpBody.validations?.required ? (0, import_picocolors.red)("*") : ""}\n\n`);
			log.message((0, import_picocolors.cyan)(tmpBody.attributes.description || "No description") + "\n");
			const inputResult = await textPrompts({
				message: tmpBody.attributes.label,
				placeholder: tmpBody.attributes.placeholder
			});
			if (isErr(inputResult)) return createErr(inputResult.err);
			if (tmpBody.validations?.required && inputResult.value.trim().length === 0) return createErr(/* @__PURE__ */ new Error("This field is required"));
			return createOk(createSome({
				title: tmpBody.attributes.label,
				contents: inputResult.value
			}));
		}
		case "textarea": {
			log.message(`${(0, import_picocolors.bold)((0, import_picocolors.cyan)(tmpBody.attributes.label))} ${tmpBody.validations?.required ? (0, import_picocolors.red)("*") : ""}\n\n`);
			log.message((0, import_picocolors.cyan)(tmpBody.attributes.description || "No description") + "\n");
			const required = tmpBody.validations?.required === true;
			const presetEditorMode = resolveTextareaEditorMode(options);
			let inputMode;
			if (isNone(presetEditorMode)) {
				const inputModeOptions = [...requiredTextareaEditorModeOptions];
				if (!required) inputModeOptions.push({
					title: "Do not enter content",
					value: "skip",
					hint: "Store an empty string for this field"
				});
				const inputModeResult = await selectPrompts({
					message: `${tmpBody.attributes.label}\nChoose how to enter the textarea content`,
					options: inputModeOptions
				});
				if (isErr(inputModeResult)) return createErr(inputModeResult.err);
				inputMode = inputModeResult.value;
			} else if (required) inputMode = presetEditorMode.value;
			else {
				const shouldEditResult = await selectPrompts({
					message: `${tmpBody.attributes.label}\nChoose whether to edit this textarea content`,
					options: [{
						title: presetEditorMode.value === "vim" ? "Edit in vim" : "Enter directly",
						value: "edit",
						selected: true
					}, {
						title: "Do not enter content",
						value: "skip",
						hint: "Store an empty string for this field"
					}]
				});
				if (isErr(shouldEditResult)) return createErr(shouldEditResult.err);
				inputMode = shouldEditResult.value === "skip" ? "skip" : presetEditorMode.value;
			}
			const textareaResult = inputMode === "skip" ? createOk("") : inputMode === "vim" ? await editTextareaWithVim({
				initialValue: tmpBody.attributes.value,
				title: tmpBody.attributes.label,
				description: tmpBody.attributes.description
			}) : await multilineTextPrompts({
				message: tmpBody.attributes.label,
				placeholder: tmpBody.attributes.placeholder
			});
			if (isErr(textareaResult)) return createErr(textareaResult.err);
			if (required && textareaResult.value.trim().length === 0) return createErr(/* @__PURE__ */ new Error("This field is required"));
			return createOk(createSome({
				title: tmpBody.attributes.label,
				contents: textareaResult.value
			}));
		}
		case "checkboxes": {
			log.message(`${(0, import_picocolors.bold)((0, import_picocolors.cyan)(tmpBody.attributes.label))} ${tmpBody.validations?.required ? (0, import_picocolors.red)("*") : ""}\n\n`);
			log.message((0, import_picocolors.cyan)(tmpBody.attributes.description || "No description") + "\n");
			const checkList = tmpBody.attributes.options.map((option) => ({
				title: option.label,
				value: option.label,
				selected: option.required || false
			}));
			const checkboxesResult = await multiselectPrompts({
				message: tmpBody.attributes.label,
				options: checkList
			});
			if (isErr(checkboxesResult)) return createErr(checkboxesResult.err);
			if (tmpBody.validations?.required && checkboxesResult.value.length === 0) return createErr(/* @__PURE__ */ new Error("At least one option must be selected"));
			for (const option of tmpBody.attributes.options) if (option.required && !checkboxesResult.value.includes(option.label)) return createErr(/* @__PURE__ */ new Error(`The option "${option.label}" is required`));
			return createOk(createSome(parseCheckboxesValue({
				items: tmpBody.attributes.options.map((option) => option.label),
				selectedItems: checkboxesResult.value,
				title: tmpBody.attributes.label
			})));
		}
		case "dropdown": {
			log.message(`${(0, import_picocolors.bold)((0, import_picocolors.cyan)(tmpBody.attributes.label))} ${tmpBody.validations?.required ? (0, import_picocolors.red)("*") : ""}\n\n`);
			log.message((0, import_picocolors.cyan)(tmpBody.attributes.description || "No description") + "\n");
			const dropdownOptions = tmpBody.attributes.options.map((option, index) => ({
				title: option,
				value: option,
				selected: tmpBody.attributes.default === index
			}));
			const dropdownResult = await selectPrompts({
				message: tmpBody.attributes.label,
				options: dropdownOptions
			});
			if (isErr(dropdownResult)) return createErr(dropdownResult.err);
			if (tmpBody.validations?.required && dropdownResult.value === "") return createErr(/* @__PURE__ */ new Error("This field is required"));
			return createOk(createSome({
				title: tmpBody.attributes.label,
				contents: dropdownResult.value
			}));
		}
		case "upload":
			log.message(`${(0, import_picocolors.bold)((0, import_picocolors.cyan)(tmpBody.attributes.label))} ${tmpBody.validations?.required ? (0, import_picocolors.red)("*") : ""}\n\n`);
			log.message((0, import_picocolors.cyan)(tmpBody.attributes.description || "No description") + "\n");
			log.message((0, import_picocolors.cyan)("File upload is not supported in this version") + "\n");
			return createOk(createNone());
		default: return createErr(/* @__PURE__ */ new Error(`Unsupported content type: ${tmpBody.type}`));
	}
}
// src/helper/write-issue-markdown/write-issue-markdown.ts
const TITLE_KEY = "title";
const LABEL_KEY = "label";
const ASSIGN_KEY = "assign";
const PARENT_KEY = "parent";
const fileNameAdjectives = [
	"ancient",
	"blue",
	"brave",
	"calm",
	"cool",
	"fancy",
	"gentle",
	"golden",
	"quiet",
	"swift"
];
const fileNameNouns = [
	"cloud",
	"field",
	"forest",
	"moon",
	"ocean",
	"river",
	"shadow",
	"smoke",
	"stone",
	"wind"
];
function createIssueMarkdown(issueContents) {
	const titleContent = issueContents.find((content) => content.title === TITLE_KEY);
	const labelContent = issueContents.find((content) => content.title === LABEL_KEY);
	const assignContent = issueContents.find((content) => content.title === ASSIGN_KEY);
	const parentContent = issueContents.find((content) => content.title === PARENT_KEY);
	if (!titleContent) return createErr(/* @__PURE__ */ new Error("Title content is required"));
	if (titleContent.contents.trim().length === 0) return createErr(/* @__PURE__ */ new Error("Issue title is required"));
	const bodyContents = issueContents.filter((content) => content.title !== TITLE_KEY && content.title !== LABEL_KEY && content.title !== ASSIGN_KEY && content.title !== PARENT_KEY);
	const markdownLines = [`---`, `title: ${titleContent.contents}`];
	if (labelContent && labelContent.contents.trim().length > 0) markdownLines.push(`label: ${labelContent.contents}`);
	if (assignContent && assignContent.contents.trim().length > 0) markdownLines.push(`assign: ${assignContent.contents}`);
	if (parentContent && parentContent.contents.trim().length > 0) markdownLines.push(`parent: ${parentContent.contents}`);
	markdownLines.push(`---`, ``);
	for (const content of bodyContents) markdownLines.push(`## ${content.title}`, ``, content.contents, ``);
	return createOk(markdownLines.join("\n"));
}
function createRandomFileName() {
	return `${fileNameAdjectives[randomInt(0, fileNameAdjectives.length)]}-${fileNameNouns[randomInt(0, fileNameNouns.length)]}-${randomInt(1e3, 1e4)}.md`;
}
async function writeUniqueMarkdownFile(markdown, cwd = process.cwd()) {
	const ghIssueDir = join(cwd, ".gh-issue");
	const mkdirResult = await checkPromiseReturn({
		fn: async () => optionConversion(await mkdir(ghIssueDir, { recursive: true })),
		err: (error) => createErr(error)
	});
	if (isErr(mkdirResult)) return createErr(mkdirResult.err);
	for (let attempt = 0; attempt < 10; attempt++) {
		const fileName = createRandomFileName();
		const filePath = join(ghIssueDir, fileName);
		const writeResult = await checkPromiseReturn({
			fn: async () => optionConversion(await writeFile(filePath, markdown, { flag: "wx" })),
			err: (error) => createErr(error)
		});
		if (isOk(writeResult)) return createOk(filePath);
		if (writeResult.err instanceof Error && "code" in writeResult.err && writeResult.err.code === "EEXIST") continue;
		return writeResult;
	}
	return createErr(/* @__PURE__ */ new Error("Failed to generate a unique markdown file name"));
}
async function writeIssueMarkdown(issueContents, cwd = process.cwd()) {
	const markdownResult = createIssueMarkdown(issueContents);
	if (isErr(markdownResult)) return markdownResult;
	return writeUniqueMarkdownFile(markdownResult.value, cwd);
}
async function writeRawIssueMarkdown(markdown, cwd = process.cwd()) {
	return writeUniqueMarkdownFile(markdown, cwd);
}
// src/helper/front-matter/front-matter.ts
function setFrontMatterField(markdown, key, value) {
	const frontMatterMatch = markdown.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
	if (!frontMatterMatch) return createErr(/* @__PURE__ */ new Error("Markdown draft must include front matter"));
	const [, frontMatter, body] = frontMatterMatch;
	const lines = frontMatter.split("\n");
	const fieldIndex = lines.findIndex((line) => line.startsWith(`${key}:`));
	const fieldLine = `${key}: ${value}`;
	if (fieldIndex >= 0) lines[fieldIndex] = fieldLine;
	else lines.push(fieldLine);
	return createOk(`---\n${lines.join("\n")}\n---\n${body}`);
}
// src/action/create/create.ts
const execFileAsync$1 = promisify(execFile);
const repositoryIssuesSchema = /* @__PURE__ */ array(/* @__PURE__ */ object({
	number: /* @__PURE__ */ number(),
	title: /* @__PURE__ */ string()
}));
function isYamlTemplate(fileName) {
	const extension = extname(fileName).toLowerCase();
	return extension === ".yml" || extension === ".yaml";
}
function isMarkdownTemplate(fileName) {
	return extname(fileName).toLowerCase() === ".md";
}
function formatMarkdownTemplateName(fileName) {
	return `${basename(fileName, extname(fileName)).replaceAll(/[_-]+/g, " ")} [markdown]`;
}
function hasValidDraftFrontMatter(markdown) {
	const frontMatterMatch = markdown.match(/^---\n([\s\S]*?)\n---\n?[\s\S]*$/);
	if (!frontMatterMatch) return false;
	return /^title:\s*(.+)$/m.test(frontMatterMatch[1]);
}
async function getInputMode() {
	const inputModeResult = await selectPrompts({
		message: "Choose how to edit the markdown issue draft",
		options: requiredTextareaEditorModeOptions,
		errorMessage: "Failed to select a markdown editor"
	});
	if (isErr(inputModeResult)) return createErr(inputModeResult.err);
	return createOk(inputModeResult.value);
}
async function createMarkdownDraft(templateContents, options) {
	const presetEditorMode = resolveTextareaEditorMode(options);
	const inputMode = isNone(presetEditorMode) ? await getInputMode() : createOk(presetEditorMode.value);
	if (isErr(inputMode)) return createErr(inputMode.err);
	const draftResult = inputMode.value === "vim" ? await editTextareaWithVim({
		initialValue: templateContents,
		title: "Issue markdown draft",
		description: "Keep the front matter, especially the title field, at the top."
	}) : await multilineTextPrompts({
		message: "Edit the markdown issue draft",
		initialValue: templateContents,
		errorMessage: "Failed to edit the markdown issue draft"
	});
	if (isErr(draftResult)) return createErr(draftResult.err);
	if (draftResult.value.trim().length === 0) return createErr(/* @__PURE__ */ new Error("Markdown draft cannot be empty"));
	if (!hasValidDraftFrontMatter(draftResult.value)) return createErr(/* @__PURE__ */ new Error("Markdown draft must include front matter with a title field"));
	return createOk(draftResult.value);
}
async function getCurrentRepository() {
	const repo = await checkPromiseReturn({
		fn: async () => (await execFileAsync$1("gh", [
			"repo",
			"view",
			"--json",
			"nameWithOwner",
			"--jq",
			".nameWithOwner"
		], { encoding: "utf8" })).stdout.trim(),
		err: (e) => createErr(/* @__PURE__ */ new Error(`error:${e}`))
	});
	if (isErr(repo)) return repo;
	if (repo.value.length === 0) return createOk("");
	return createOk(repo.value);
}
async function getAssignableUsers(repo) {
	return await checkPromiseReturn({
		fn: async () => (await execFileAsync$1("gh", [
			"api",
			"--paginate",
			`repos/${repo}/assignees`,
			"--jq",
			".[].login"
		], { encoding: "utf8" })).stdout.trim().split("\n").filter(Boolean),
		err: (e) => createErr(/* @__PURE__ */ new Error(`error: ${e}`))
	});
}
async function getOpenIssues(repo) {
	return await checkPromiseReturn({
		fn: async () => {
			const response = await execFileAsync$1("gh", [
				"issue",
				"list",
				"--repo",
				repo,
				"--state",
				"open",
				"--limit",
				"100",
				"--json",
				"number,title"
			], { encoding: "utf8" });
			const parsedResponse = JSON.parse(response.stdout);
			const result = /* @__PURE__ */ safeParse(repositoryIssuesSchema, parsedResponse);
			if (!result.success) throw new Error("Invalid response while fetching open issues");
			return result.output;
		},
		err: (e) => createErr(/* @__PURE__ */ new Error(`error: ${e}`))
	});
}
async function promptParentIssueNumber(repo) {
	const isSubIssueResult = await confirmPrompts({
		message: "Create this draft as a sub-issue?",
		initialValue: false
	});
	if (isErr(isSubIssueResult)) return createErr(isSubIssueResult.err);
	if (!isSubIssueResult.value) return createOk(createNone());
	const issuesSpinner = spinner();
	issuesSpinner.start("Fetching open issues for parent selection...");
	const openIssuesResult = await getOpenIssues(repo);
	if (isErr(openIssuesResult)) {
		issuesSpinner.stop("Fetching open issues failed.");
		return createErr(openIssuesResult.err);
	}
	issuesSpinner.stop("Fetched open issues.");
	if (openIssuesResult.value.length === 0) return createErr(/* @__PURE__ */ new Error("No open issues are available to select as a parent issue"));
	const selectionResult = await selectPrompts({
		message: "Select the parent issue",
		options: openIssuesResult.value.map((issue) => ({
			title: `#${issue.number} ${issue.title}`,
			value: issue.number
		})),
		errorMessage: "Failed to select a parent issue"
	});
	if (isErr(selectionResult)) return createErr(selectionResult.err);
	return createOk(createSome(selectionResult.value));
}
async function applyParentIssueToMarkdownDraft(markdownDraft, parentIssueNumber) {
	if (isNone(parentIssueNumber)) return createOk(markdownDraft);
	return setFrontMatterField(markdownDraft, "parent", parentIssueNumber.value.toString());
}
async function getAvailableLabels(repo) {
	return await checkPromiseReturn({
		fn: async () => (await execFileAsync$1("gh", [
			"api",
			`repos/${repo}/labels`,
			"--jq",
			".[].name"
		], { encoding: "utf8" })).stdout.trim().split("\n").filter(Boolean),
		err: (e) => createErr(/* @__PURE__ */ new Error(`error: ${e}`))
	});
}
async function getAssignableUsersWithSpinner(repo) {
	const metadataSpinner = spinner();
	metadataSpinner.start("Fetching assignable users...");
	const result = await getAssignableUsers(repo);
	if (isErr(result)) {
		metadataSpinner.stop("Fetching assignable users failed.");
		return result;
	}
	metadataSpinner.stop("Fetched assignable users.");
	return result;
}
async function createIssueAction(options = {}) {
	const ghIssueDir = join(process.cwd(), ".gh-issue");
	if (!existsSync(ghIssueDir)) {
		log.error(".gh-issue directory does not exist. Please run `gh-issue-kit init` first.");
		process.exit(1);
	}
	const findTemplateResult = findTemplates();
	const issueContents = [];
	if (isErr(findTemplateResult)) {
		log.error(`Error: ${findTemplateResult.err.message}`);
		process.exit(1);
	}
	const yamlFiles = findTemplateResult.value.filter(isYamlTemplate);
	const markdownFiles = findTemplateResult.value.filter(isMarkdownTemplate);
	const yamlTemplates = checkResultReturn({
		fn: () => ymlParse(yamlFiles).map((tmp) => ({
			kind: "yaml",
			fileName: tmp.fileName,
			name: `${tmp.name} [form]`,
			contents: tmp.contents
		})),
		err: (e) => createErr(e)
	});
	if (isErr(yamlTemplates)) {
		log.error(`Error: ${yamlTemplates.err.message}`);
		process.exit(1);
	}
	const markdownTemplates = checkResultReturn({
		fn: () => markdownFiles.map((fileName) => ({
			kind: "markdown",
			fileName,
			name: formatMarkdownTemplateName(fileName),
			contents: readFileSync(join(process.cwd(), ".github", "ISSUE_TEMPLATE", fileName), "utf8")
		})),
		err: (e) => createErr(e)
	});
	if (isErr(markdownTemplates)) {
		log.error(`Error: ${markdownTemplates.err.message}`);
		process.exit(1);
	}
	const templates = [...yamlTemplates.value, ...markdownTemplates.value];
	const selectedTemplate = await selectTemplate(templates.map((tmp) => ({
		name: tmp.name,
		fileName: tmp.fileName
	})));
	if (isErr(selectedTemplate)) {
		log.error(`Error: ${selectedTemplate.err.message}`);
		process.exit(1);
	}
	const foundTemplate = optionConversion(templates.find((tmp) => tmp.fileName === selectedTemplate.value));
	if (isNone(foundTemplate)) {
		log.error("Error: Selected template not found");
		process.exit(1);
	}
	const repository = await getCurrentRepository();
	if (isErr(repository)) {
		log.error(`Error: ${repository.err.message}`);
		process.exit(1);
	}
	const parentIssueNumberResult = repository.value.length > 0 ? await promptParentIssueNumber(repository.value) : createOk(createNone());
	if (isErr(parentIssueNumberResult)) {
		log.error(`Error: ${parentIssueNumberResult.err.message}`);
		process.exit(1);
	}
	if (foundTemplate.value.kind === "markdown") {
		const markdownDraftResult = await createMarkdownDraft(foundTemplate.value.contents, options);
		if (isErr(markdownDraftResult)) {
			log.error(`Error: ${markdownDraftResult.err.message}`);
			process.exit(1);
		}
		const markdownDraft = await applyParentIssueToMarkdownDraft(markdownDraftResult.value, parentIssueNumberResult.value);
		if (isErr(markdownDraft)) {
			log.error(`Error: ${markdownDraft.err.message}`);
			process.exit(1);
		}
		const writeMarkdownResult = await writeRawIssueMarkdown(markdownDraft.value);
		if (isErr(writeMarkdownResult)) {
			log.error(`Error: ${writeMarkdownResult.err.message}`);
			process.exit(1);
		}
		log.success(`Saved issue draft: ${writeMarkdownResult.value}`);
		return;
	}
	log.message(`${(0, import_picocolors.bold)((0, import_picocolors.green)(foundTemplate.value.name))}\n`);
	log.message(foundTemplate.value.contents.description ? `${foundTemplate.value.contents.description}\n` : "No contents provided.\n");
	const title = await textPrompts({
		message: "Enter the issue title",
		placeholder: "Issue title"
	});
	if (isErr(title)) {
		log.error(`Error: ${title.err.message}`);
		process.exit(1);
	}
	if (title.value.trim().length === 0) {
		log.error("Error: Issue title is required");
		process.exit(1);
	}
	issueContents.push({
		title: "title",
		contents: title.value.trim()
	});
	for (const tmp of foundTemplate.value.contents.body) {
		const contentResult = await createContents(tmp, options);
		if (isErr(contentResult)) {
			log.error(`Error: ${contentResult.err.message}`);
			process.exit(1);
		}
		if (isSome(contentResult.value)) issueContents.push(contentResult.value.value);
	}
	if (repository.value.length > 0) {
		if (isSome(parentIssueNumberResult.value)) issueContents.push({
			title: "parent",
			contents: parentIssueNumberResult.value.value.toString()
		});
		const metadataSpinner = spinner();
		metadataSpinner.start("Fetching repository labels...");
		const availableLabels = await getAvailableLabels(repository.value);
		if (isErr(availableLabels)) {
			metadataSpinner.stop("Fetching repository labels failed.");
			log.error(`Error: ${availableLabels.err.message}`);
			process.exit(1);
		}
		metadataSpinner.stop("Fetched repository labels.");
		if (availableLabels.value.length > 0) {
			const templateLabels = foundTemplate.value.contents.labels ?? [];
			const labelsResult = await autocompleteMultiselectPrompts({
				message: "Select labels",
				required: false,
				options: availableLabels.value.map((label) => ({
					title: label,
					value: label,
					selected: templateLabels.includes(label)
				}))
			});
			if (isErr(labelsResult)) {
				log.error(`Error: ${labelsResult.err.message}`);
				process.exit(1);
			}
			if (labelsResult.value.length > 0) issueContents.push({
				title: "label",
				contents: labelsResult.value.join(",")
			});
		}
	}
	const assignees = repository.value.length > 0 ? await getAssignableUsersWithSpinner(repository.value) : createOk([]);
	if (isErr(assignees)) {
		log.error(`Error: ${assignees.err.message}`);
		process.exit(1);
	}
	if (assignees.value.length > 0) {
		const assigneeResult = await autocompleteMultiselectPrompts({
			message: "Select assignees",
			required: false,
			options: assignees.value.map((assignee) => ({
				title: assignee,
				value: assignee
			}))
		});
		if (isErr(assigneeResult)) {
			log.error(`Error: ${assigneeResult.err.message}`);
			process.exit(1);
		}
		if (assigneeResult.value.length > 0) issueContents.push({
			title: "assign",
			contents: assigneeResult.value.join(",")
		});
	}
	const writeMarkdownResult = await writeIssueMarkdown(issueContents);
	if (isErr(writeMarkdownResult)) {
		log.error(`Error: ${writeMarkdownResult.err.message}`);
		process.exit(1);
	}
	log.success(`Saved issue draft: ${writeMarkdownResult.value}`);
}
// src/helper/draft-issue/draft-issue.ts
const DRAFTS_DIR = ".gh-issue";
const README_FILE = `${DRAFTS_DIR}/README.md`;
async function findDraftIssues(cwd = process.cwd()) {
	const result = await checkPromiseReturn({
		fn: () => (0, import_out.default)(`${DRAFTS_DIR}/**/*.md`, {
			cwd,
			onlyFiles: true,
			dot: true
		}),
		err: (error) => createErr(error)
	});
	if (isErr(result)) return result;
	return createOk(result.value.filter((filePath) => filePath !== README_FILE));
}
function parseDraftIssue(filePath, cwd = process.cwd()) {
	const frontMatterMatch = readFileSync(join(cwd, filePath), "utf8").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
	if (!frontMatterMatch) throw new Error(`Missing front matter in ${filePath}`);
	const [, frontMatter, markdownBody] = frontMatterMatch;
	const titleMatch = frontMatter.match(/^title:\s*(.+)$/m);
	const labelMatch = frontMatter.match(/^label:\s*(.+)$/m);
	const assignMatch = frontMatter.match(/^assign:\s*(.+)$/m);
	const parentMatch = frontMatter.match(/^parent:\s*(.+)$/m);
	const parentIssueNumber = parentMatch ? Number.parseInt(parentMatch[1].trim(), 10) : void 0;
	if (!titleMatch) throw new Error(`Missing title in front matter: ${filePath}`);
	if (parentMatch && (parentIssueNumber === void 0 || Number.isNaN(parentIssueNumber))) throw new Error(`Invalid parent issue number in front matter: ${filePath}`);
	return {
		filePath,
		title: titleMatch[1].trim(),
		body: markdownBody.trim(),
		labels: labelMatch?.[1]?.split(",").map((label) => label.trim()).filter(Boolean),
		assignees: assignMatch?.[1]?.split(",").map((assignee) => assignee.trim()).filter(Boolean),
		parentIssueNumber
	};
}
// src/command/send/send.ts
async function selectDraftIssues(draftFiles) {
	return await multiselectPrompts({
		message: "Select issue drafts to send",
		options: draftFiles.map((filePath) => ({
			title: filePath,
			value: filePath
		})),
		cancelMessage: "No issue drafts selected. Canceled.",
		errorMessage: "Failed to select issue drafts"
	});
}
// src/action/send/send.ts
const execFileAsync = promisify(execFile);
const createdIssueResponseSchema = /* @__PURE__ */ object({
	id: /* @__PURE__ */ number(),
	number: /* @__PURE__ */ number(),
	html_url: /* @__PURE__ */ string()
});
async function runGh(args) {
	return (await execFileAsync("gh", args, { encoding: "utf8" })).stdout.trim();
}
async function verifyGhAuth() {
	await runGh(["auth", "status"]);
}
async function resolveRepository() {
	return await runGh([
		"repo",
		"view",
		"--json",
		"nameWithOwner",
		"--jq",
		".nameWithOwner"
	]);
}
async function createIssueWithGh(issue) {
	const args = [
		"api",
		`repos/${issue.repository}/issues`,
		"--method",
		"POST",
		"--header",
		"Accept: application/vnd.github+json",
		"--field",
		`title=${issue.title}`,
		"--field",
		`body=${issue.body}`
	];
	for (const label of issue.labels ?? []) args.push("--field", `labels[]=${label}`);
	for (const assignee of issue.assignees ?? []) args.push("--field", `assignees[]=${assignee}`);
	const response = await runGh(args);
	const parsedResponse = JSON.parse(response);
	const result = /* @__PURE__ */ safeParse(createdIssueResponseSchema, parsedResponse);
	if (!result.success) throw new Error("Invalid response while creating an issue");
	return result.output;
}
async function addSubIssueWithGh(params) {
	await runGh([
		"api",
		`repos/${params.repository}/issues/${params.parentIssueNumber}/sub_issues`,
		"--method",
		"POST",
		"--header",
		"Accept: application/vnd.github+json",
		"--field",
		`sub_issue_id=${params.subIssueId}`
	]);
}
async function sendIssueAction(options = {}) {
	const isAll = options.all || process.env.npm_config_all === "true";
	const draftFilesResult = await findDraftIssues();
	if (isErr(draftFilesResult)) {
		log.error(`Error: ${draftFilesResult.err.message}`);
		process.exit(1);
	}
	if (draftFilesResult.value.length === 0) {
		log.error("No issue drafts found in .gh-issue.");
		process.exit(1);
	}
	const selectedIssues = isAll ? createOk(draftFilesResult.value) : await selectDraftIssues(draftFilesResult.value);
	if (isErr(selectedIssues)) {
		log.error(`Error: ${selectedIssues.err.message}`);
		process.exit(1);
	}
	const authResult = await checkPromiseVoid({
		fn: async () => await verifyGhAuth(),
		err: (e) => createErr(/* @__PURE__ */ new Error(`gh authentication check failed. Please run \`gh auth login\`: ${e instanceof Error ? e.message : "Unknown error"}`))
	});
	if (isErr(authResult)) {
		log.error(`Error: ${authResult.err.message}`);
		process.exit(1);
	}
	const repositoryResult = await checkPromiseReturn({
		fn: async () => await resolveRepository(),
		err: (e) => createErr(/* @__PURE__ */ new Error(`Failed to resolve the current GitHub repository. Please check the git remote and gh repository access: ${e instanceof Error ? e.message : "Unknown error"}`))
	});
	if (isErr(repositoryResult)) {
		log.error(`Error: ${repositoryResult.err.message}`);
		process.exit(1);
	}
	const spin = spinner();
	spin.start(`${(0, import_picocolors.bold)((0, import_picocolors.green)("Repository"))}\n${repositoryResult.value}\n`);
	for (const selectedDraft of selectedIssues.value) {
		spin.message(`Sending ${selectedDraft}...`);
		const issue = parseDraftIssue(selectedDraft);
		const createdIssue = await checkPromiseReturn({
			fn: async () => await createIssueWithGh({
				...issue,
				repository: repositoryResult.value
			}),
			err: (e) => createErr(/* @__PURE__ */ new Error(`Failed to create issue for ${selectedDraft} with gh CLI: ${e instanceof Error ? e.message : "Unknown error"}`))
		});
		if (isErr(createdIssue)) {
			spin.cancel(`Failed to send issue draft: ${selectedDraft}\nError: ${createdIssue.err.message}`);
			process.exit(1);
		}
		if (issue.parentIssueNumber !== void 0) {
			const addSubIssueResult = await checkPromiseVoid({
				fn: async () => await addSubIssueWithGh({
					repository: repositoryResult.value,
					parentIssueNumber: issue.parentIssueNumber,
					subIssueId: createdIssue.value.id
				}),
				err: (e) => createErr(/* @__PURE__ */ new Error(`Issue was created but could not be linked to parent #${issue.parentIssueNumber}: ${e instanceof Error ? e.message : "Unknown error"}`))
			});
			if (isErr(addSubIssueResult)) {
				spin.cancel(`Failed to send issue draft: ${selectedDraft}\nError: ${addSubIssueResult.err.message}`);
				process.exit(1);
			}
		}
		rmSync(join(process.cwd(), selectedDraft));
		spin.message(`Sent ${selectedDraft}`);
		log.success(`${(0, import_picocolors.bold)((0, import_picocolors.green)("Issue created successfully"))}\n${createdIssue.value.html_url}\n`);
		log.success(`${(0, import_picocolors.bold)((0, import_picocolors.green)("Removed draft"))}\n${selectedDraft}\n`);
	}
	spin.stop("All selected drafts were sent.");
}
// src/helper/custom-template/custom-template.ts
/**
* Normalizes a template file name to a `.yml` file path.
*/
function normalizeTemplateFileName(fileName) {
	return `${fileName.trim().replace(/\.ya?ml$/i, "")}.yml`;
}
/**
* Normalizes a template file name to a `.md` file path.
*/
function normalizeMarkdownTemplateFileName(fileName) {
	return `${fileName.trim().replace(/\.md$/i, "")}.md`;
}
function createMarkdownTemplateBodyInitialValue() {
	return [
		"## Summary",
		"",
		""
	].join("\n");
}
function createMarkdownTemplateContents(templateTitle, body) {
	const normalizedBody = body.trim();
	return [
		"---",
		`title: ${JSON.stringify(templateTitle)}`,
		"---",
		"",
		normalizedBody,
		""
	].join("\n");
}
/**
* Converts a field label into a GitHub issue form friendly slug.
*/
function slugifyFieldId(label) {
	const slug = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
	return slug.length > 0 ? slug : "field";
}
/**
* Generates a unique field id by appending a numeric suffix when needed.
*/
function createUniqueFieldId(label, usedIds) {
	const baseId = slugifyFieldId(label);
	if (!usedIds.has(baseId)) {
		usedIds.add(baseId);
		return baseId;
	}
	let suffix = 2;
	while (usedIds.has(`${baseId}-${suffix}`)) suffix += 1;
	const uniqueId = `${baseId}-${suffix}`;
	usedIds.add(uniqueId);
	return uniqueId;
}
/**
* Prompts for optional multi-line text after confirming whether to edit it.
*/
async function promptOptionalLongText(message) {
	const shouldEdit = await confirmPrompts({
		message,
		initialValue: false
	});
	if (isErr(shouldEdit)) return shouldEdit;
	if (!shouldEdit.value) return createOk(createNone());
	const content = await multilineTextPrompts({ message });
	if (isErr(content)) return content;
	return createOk(createSome(content.value));
}
/**
* Prompts for optional single-line text and trims the result.
*/
async function promptOptionalText(message, placeholder) {
	const value = await textPrompts({
		message,
		placeholder
	});
	if (isErr(value)) return value;
	return createOk(value.value.trim());
}
/**
* Prompts for required single-line text and rejects empty input.
*/
async function promptRequiredText(message, placeholder) {
	const value = await textPrompts({
		message,
		placeholder
	});
	if (isErr(value)) return value;
	if (value.value.trim().length === 0) return createErr(/* @__PURE__ */ new Error("This field is required"));
	return value;
}
/**
* Prompts for the next issue form body element type.
*/
async function promptBodyElementType() {
	return await selectPrompts({
		message: "Select the next body item type",
		options: [
			{
				title: "markdown",
				value: "markdown",
				selected: true
			},
			{
				title: "input",
				value: "input"
			},
			{
				title: "textarea",
				value: "textarea"
			},
			{
				title: "dropdown",
				value: "dropdown"
			},
			{
				title: "checkboxes",
				value: "checkboxes"
			},
			{
				title: "upload",
				value: "upload"
			},
			{
				title: "end",
				value: "end"
			}
		]
	});
}
/**
* Collects shared metadata used by form elements with an id and label.
*/
async function promptCommonFieldMetadata(usedIds) {
	const label = await promptRequiredText("Field label");
	if (isErr(label)) return label;
	const description = await promptOptionalLongText("Add a description?");
	if (isErr(description)) return description;
	const required = await confirmPrompts({
		message: "Is this field required?",
		initialValue: false
	});
	if (isErr(required)) return required;
	return createOk({
		id: createUniqueFieldId(label.value, usedIds),
		label: label.value,
		description: isSome(description.value) ? description.value.value : void 0,
		required: required.value
	});
}
/**
* Prompts for a static markdown body element.
*/
async function promptMarkdownElement() {
	const value = await multilineTextPrompts({ message: "Markdown body" });
	if (isErr(value)) return value;
	return createOk({
		type: "markdown",
		attributes: { value: value.value }
	});
}
/**
* Prompts for a text input form element.
*/
async function promptInputElement(usedIds) {
	const metadata = await promptCommonFieldMetadata(usedIds);
	if (isErr(metadata)) return metadata;
	const placeholder = await promptOptionalLongText("Add a placeholder?");
	if (isErr(placeholder)) return placeholder;
	const value = await promptOptionalLongText("Add an initial value?");
	if (isErr(value)) return value;
	return createOk({
		type: "input",
		id: metadata.value.id,
		attributes: {
			label: metadata.value.label,
			description: metadata.value.description,
			placeholder: isSome(placeholder.value) ? placeholder.value.value : void 0,
			value: isSome(value.value) ? value.value.value : void 0
		},
		validations: { required: metadata.value.required }
	});
}
/**
* Prompts for a textarea form element.
*/
async function promptTextareaElement(usedIds) {
	const metadata = await promptCommonFieldMetadata(usedIds);
	if (isErr(metadata)) return metadata;
	const placeholder = await promptOptionalLongText("Add a placeholder?");
	if (isErr(placeholder)) return placeholder;
	const value = await promptOptionalLongText("Add an initial value?");
	if (isErr(value)) return value;
	const render = await promptOptionalText("Render mode (optional)", "shell");
	if (isErr(render)) return render;
	return createOk({
		type: "textarea",
		id: metadata.value.id,
		attributes: {
			label: metadata.value.label,
			description: metadata.value.description,
			placeholder: isSome(placeholder.value) ? placeholder.value.value : void 0,
			value: isSome(value.value) ? value.value.value : void 0,
			render: render.value.length > 0 ? render.value : void 0
		},
		validations: { required: metadata.value.required }
	});
}
/**
* Prompts for a dropdown form element and validates its default option index.
*/
async function promptDropdownElement(usedIds) {
	const metadata = await promptCommonFieldMetadata(usedIds);
	if (isErr(metadata)) return metadata;
	const multiple = await confirmPrompts({
		message: "Allow multiple selections?",
		initialValue: false
	});
	if (isErr(multiple)) return multiple;
	const options = [];
	while (true) {
		const option = await promptRequiredText(`Dropdown option ${options.length + 1}`);
		if (isErr(option)) return option;
		options.push(option.value);
		const addMore = await confirmPrompts({
			message: "Add another dropdown option?",
			initialValue: true
		});
		if (isErr(addMore)) return addMore;
		if (!addMore.value) break;
	}
	const defaultIndex = await numberPrompts({
		message: `Default option index from 0 to ${options.length - 1} (optional)`,
		placeholder: "0",
		required: false,
		min: 0,
		max: options.length - 1
	});
	if (isErr(defaultIndex)) return defaultIndex;
	const parsedDefault = isSome(defaultIndex.value) ? defaultIndex.value.value : void 0;
	return createOk({
		type: "dropdown",
		id: metadata.value.id,
		attributes: {
			label: metadata.value.label,
			description: metadata.value.description,
			multiple: multiple.value,
			options,
			default: parsedDefault
		},
		validations: { required: metadata.value.required }
	});
}
/**
* Prompts for a checkbox group form element.
*/
async function promptCheckboxesElement(usedIds) {
	const metadata = await promptCommonFieldMetadata(usedIds);
	if (isErr(metadata)) return metadata;
	const options = [];
	while (true) {
		const label = await promptRequiredText(`Checkbox option ${options.length + 1}`);
		if (isErr(label)) return label;
		const required = await confirmPrompts({
			message: `Require "${label.value}"?`,
			initialValue: false
		});
		if (isErr(required)) return required;
		options.push({
			label: label.value,
			required: required.value || void 0
		});
		const addMore = await confirmPrompts({
			message: "Add another checkbox option?",
			initialValue: true
		});
		if (isErr(addMore)) return addMore;
		if (!addMore.value) break;
	}
	return createOk({
		type: "checkboxes",
		id: metadata.value.id,
		attributes: {
			label: metadata.value.label,
			description: metadata.value.description,
			options
		},
		validations: { required: metadata.value.required }
	});
}
/**
* Prompts for an upload form element.
*/
async function promptUploadElement(usedIds) {
	const metadata = await promptCommonFieldMetadata(usedIds);
	if (isErr(metadata)) return metadata;
	return createOk({
		type: "upload",
		id: metadata.value.id,
		attributes: {
			label: metadata.value.label,
			description: metadata.value.description
		},
		validations: { required: metadata.value.required }
	});
}
/**
* Repeatedly collects issue form body elements until the user finishes.
*/
async function promptBodyElements() {
	const body = [];
	const usedIds = /* @__PURE__ */ new Set();
	while (true) {
		const nextType = await promptBodyElementType();
		if (isErr(nextType)) return nextType;
		if (nextType.value === "end") {
			const shouldFinish = await confirmPrompts({
				message: "Are you sure you want to finish?",
				initialValue: true
			});
			if (isErr(shouldFinish)) return shouldFinish;
			if (shouldFinish.value) return createOk(body);
			continue;
		}
		const element = nextType.value === "markdown" ? await promptMarkdownElement() : nextType.value === "input" ? await promptInputElement(usedIds) : nextType.value === "textarea" ? await promptTextareaElement(usedIds) : nextType.value === "dropdown" ? await promptDropdownElement(usedIds) : nextType.value === "checkboxes" ? await promptCheckboxesElement(usedIds) : await promptUploadElement(usedIds);
		if (isErr(element)) return element;
		body.push(element.value);
	}
}
/**
* Builds and writes a custom GitHub issue template file.
*/
async function createCustomIssueTemplate(cwd = process.cwd()) {
	const fileName = await promptRequiredText("Template file name", "custom_issue");
	if (isErr(fileName)) return fileName;
	const name = await promptRequiredText("Template name");
	if (isErr(name)) return name;
	const description = await promptRequiredText("Template description");
	if (isErr(description)) return description;
	const title = await promptOptionalText("Default issue title prefix (optional)");
	if (isErr(title)) return title;
	const body = await promptBodyElements();
	if (isErr(body)) return body;
	const contents = {
		name: name.value,
		description: description.value,
		title: title.value.length > 0 ? title.value : void 0,
		body: body.value
	};
	const issueTemplateDir = join(cwd, ".github", "ISSUE_TEMPLATE");
	const targetPath = join(issueTemplateDir, normalizeTemplateFileName(fileName.value));
	if (existsSync(targetPath)) return createErr(/* @__PURE__ */ new Error(`Already exists ${targetPath}`));
	await mkdir(issueTemplateDir, { recursive: true });
	await writeFile(targetPath, dump(contents, {
		lineWidth: -1,
		noRefs: true
	}), { flag: "wx" });
	return createOk(targetPath);
}
/**
* Builds and writes a custom markdown issue template file.
*/
async function createCustomMarkdownTemplate({ cwd = process.cwd(), inputMode }) {
	const fileName = await promptRequiredText("Template file name", "custom_issue");
	if (isErr(fileName)) return fileName;
	const templateTitle = await promptRequiredText("Template title");
	if (isErr(templateTitle)) return templateTitle;
	const markdownResult = inputMode === "vim" ? await editTextareaWithVim({
		initialValue: createMarkdownTemplateBodyInitialValue(),
		title: "Issue template body",
		description: "Write the template body. The front matter is added automatically."
	}) : await multilineTextPrompts({
		message: "Issue template body",
		initialValue: createMarkdownTemplateBodyInitialValue(),
		errorMessage: "Failed to enter markdown template body"
	});
	if (isErr(markdownResult)) return markdownResult;
	if (markdownResult.value.trim().length === 0) return createErr(/* @__PURE__ */ new Error("Markdown template cannot be empty"));
	const issueTemplateDir = join(cwd, ".github", "ISSUE_TEMPLATE");
	const targetPath = join(issueTemplateDir, normalizeMarkdownTemplateFileName(fileName.value));
	if (existsSync(targetPath)) return createErr(/* @__PURE__ */ new Error(`Already exists ${targetPath}`));
	await mkdir(issueTemplateDir, { recursive: true });
	await writeFile(targetPath, createMarkdownTemplateContents(templateTitle.value, markdownResult.value), { flag: "wx" });
	return createOk(targetPath);
}
// src/action/add-tmp/add-tmp.ts
const bundledTemplateChoices = [
	{
		title: "Bug report(yml)",
		value: "bug_report.yml",
		selected: true
	},
	{
		title: "Bug report(md)",
		value: "bug_report.md",
		selected: true
	},
	{
		title: "Feature request(yml)",
		value: "feature_request.yml",
		selected: true
	},
	{
		title: "Feature request(md)",
		value: "feature_request.md",
		selected: true
	}
];
/**
* Prompts for bundled template variants, including YAML and Markdown files.
*/
async function selectBundledTemplateVariants() {
	return await multiselectPrompts({
		message: "Select issue template types",
		options: bundledTemplateChoices,
		cancelMessage: "No template types selected. Canceled.",
		errorMessage: "Failed to select issue template types"
	});
}
async function selectCustomTemplateFormat() {
	return await selectPrompts({
		message: "Choose the custom template format",
		options: [{
			title: "YAML issue form",
			value: "yaml",
			selected: true
		}, {
			title: "Markdown issue template",
			value: "md"
		}],
		errorMessage: "Failed to select a custom template format"
	});
}
async function createCustomMarkdownTemplateWithPrompt() {
	const inputModeResult = await selectPrompts({
		message: "Choose how to enter the markdown template",
		options: requiredTextareaEditorModeOptions,
		errorMessage: "Failed to select a markdown editor"
	});
	if (isErr(inputModeResult)) return inputModeResult;
	return await createCustomMarkdownTemplate({ inputMode: inputModeResult.value });
}
/**
* Adds bundled or custom issue templates into `.github/ISSUE_TEMPLATE`.
*/
async function addTemplateAction() {
	const templateMode = await selectPrompts({
		message: ["Use a bundled template?", "Available: bug_report (ja/en), feature_request (ja/en)"].join("\n"),
		options: [{
			title: "Use bundled template",
			value: "bundled",
			selected: true
		}, {
			title: "Create custom template",
			value: "custom"
		}],
		errorMessage: "Failed to select a template mode"
	});
	if (isErr(templateMode)) {
		log.error(`Error: ${templateMode.err.message}`);
		process.exit(1);
	}
	if (templateMode.value === "custom") {
		const formatResult = await selectCustomTemplateFormat();
		if (isErr(formatResult)) {
			log.error(`Error: ${formatResult.err.message}`);
			process.exit(1);
		}
		const result = formatResult.value === "yaml" ? await createCustomIssueTemplate() : await createCustomMarkdownTemplateWithPrompt();
		if (isErr(result)) {
			log.error(`Error: ${result.err.message}`);
			process.exit(1);
		}
		outro(`Created ${result.value}`);
		return;
	}
	const typeResult = await selectBundledTemplateVariants();
	const spin = spinner();
	if (isErr(typeResult)) {
		log.error(`Error: ${typeResult.err.message}`);
		process.exit(1);
	}
	if (typeResult.value.length === 0) {
		cancel(`No template types selected. Canceled.`);
		process.exit(0);
	}
	const langResult = await selectLanguages();
	if (isErr(langResult)) {
		log.error(`Error: ${langResult.err.message}`);
		process.exit(1);
	}
	if (langResult.value.length === 0) {
		cancel(`No languages selected. Canceled.`);
		process.exit(0);
	}
	const templates = [];
	for (const lang of langResult.value) for (const templateType of typeResult.value) {
		const [name, ext] = templateType.split(".");
		templates.push({
			lang,
			file: `${name}_${lang}.${ext}`
		});
	}
	const githubDir = join$1(process.cwd(), ".github");
	const issueTemplateDir = join$1(githubDir, "ISSUE_TEMPLATE");
	const cliDir = dirname$1(fileURLToPath$1(import.meta.url));
	const templateRoot = join$1(cliDir, "template");
	await mkdir(githubDir, { recursive: true });
	await mkdir(issueTemplateDir, { recursive: true });
	spin.start("Creating issue templates...");
	for (const template of templates) {
		const templatePath = join$1(issueTemplateDir, template.file);
		if (existsSync(templatePath)) {
			spin.error(`Already exists ${templatePath}. Skipped.`);
			continue;
		}
		const templateDir = join$1(templateRoot, template.lang);
		spin.message(`Creating ${template.file}...`);
		const res = await copy(template.file, issueTemplateDir, {
			parents: false,
			cwd: templateDir
		});
		if (isErr(res)) {
			spin.error(`Error: ${res.err.message}`);
			process.exit(1);
		}
		spin.message(`Created ${templatePath}\n`);
	}
	spin.stop();
	outro("All done!");
}
// src/command/core/core.ts
function getPackageVersion() {
	const packageJsonPath = findPackageJSON(import.meta.url);
	if (!packageJsonPath) return "0.0.0";
	const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));
	return typeof packageJson.version === "string" ? packageJson.version : "0.0.0";
}
const subCommands = [
	define({
		name: "init",
		description: "Create bug report and feature request issue templates",
		run: initAction
	}),
	define({
		name: "create",
		description: "Create an issue template",
		args: {
			vim: {
				type: "boolean",
				description: "Use Vim editor for textarea"
			},
			direct: {
				type: "boolean",
				description: "Use direct multiline input for textarea"
			}
		},
		run: ({ values }) => createIssueAction({
			vim: values.vim,
			direct: values.direct
		})
	}),
	define({
		name: "send",
		description: "Send an issue draft to GitHub",
		args: { all: {
			type: "boolean",
			description: "Send all issue drafts without selection prompt"
		} },
		run: ({ values }) => sendIssueAction({ all: values.all })
	}),
	define({
		name: "add-tmp",
		aliases: ["add"],
		description: "Add a new issue template to .github/ISSUE_TEMPLATE (alias: add)",
		run: addTemplateAction
	})
];
async function runCli(argv = process.argv) {
	const args = argv.slice(2);
	if (args.length === 0) {
		process.exitCode = 1;
		args.push("--help");
	} else if (args[0] === "help") {
		args.shift();
		args.push("--help");
	}
	await cli(args, { description: "Create GitHub issue templates" }, {
		name: "gh-issue-kit",
		version: getPackageVersion(),
		strict: true,
		strictPositionals: true,
		subCommands
	});
}
// src/run/run.ts
const handleSigTerm = () => process.exit(0);
process.on("SIGTERM", handleSigTerm);
process.on("SIGINT", handleSigTerm);
async function run(argv = process.argv) {
	await runCli(argv);
}
// src/templates/templates.ts
const defaultTemplateName = "issue";
const defaultLanguage = "en";
const initTemplateNames = ["bug_report", "feature_request"];
const templateAliases = /* @__PURE__ */ new Map([["bug", "bug_report"], ["feature", "feature_request"]]);
function getTemplatePaths(name, language) {
	const templateName = resolveTemplateName(name);
	const localizedName = language === "ja" ? `${templateName}_ja` : templateName;
	const moduleDir = dirname(fileURLToPath(import.meta.url));
	return [join(moduleDir, "template", language, `${localizedName}.yml`), join(moduleDir, "..", "..", "template", language, `${localizedName}.yml`)];
}
function parseLanguage(argv) {
	const langIndex = argv.findIndex((arg) => arg === "--lang" || arg === "-l");
	if (langIndex === -1) return defaultLanguage;
	return argv[langIndex + 1] ?? defaultLanguage;
}
function isOptionValue(argv, index) {
	return argv[index - 1] === "--lang" || argv[index - 1] === "-l";
}
async function createIssueTemplateYaml(name, language = defaultLanguage) {
	const [bundledTemplatePath, sourceTemplatePath] = getTemplatePaths(name, language);
	try {
		return await readFile(bundledTemplatePath, "utf8");
	} catch (error) {
		if (error instanceof Error && "code" in error && error.code === "ENOENT") return readFile(sourceTemplatePath, "utf8");
		throw error;
	}
}
function parseTemplateArgs(argv) {
	const force = argv.includes("--force") || argv.includes("-f");
	const language = parseLanguage(argv);
	const name = argv.find((arg, index) => !arg.startsWith("-") && !isOptionValue(argv, index)) ?? defaultTemplateName;
	return {
		force,
		language,
		name: resolveTemplateName(name.endsWith(".yml") ? name.slice(0, -4) : name)
	};
}
function resolveTemplateName(name) {
	return templateAliases.get(name) ?? name;
}
async function createIssueTemplate(argv, cwd = process.cwd()) {
	const { force, language, name } = parseTemplateArgs(argv);
	return writeIssueTemplate(name, force, language, cwd);
}
async function writeIssueTemplate(name, force, language, cwd) {
	const templateDir = join(cwd, ".github", "ISSUE_TEMPLATE");
	const templatePath = join(templateDir, `${name}.yml`);
	const template = await createIssueTemplateYaml(name, language);
	await mkdir(templateDir, { recursive: true });
	await writeFile(templatePath, template, { flag: force ? "w" : "wx" });
	return templatePath;
}
async function initIssueTemplates(argv, cwd = process.cwd()) {
	const force = argv.includes("--force") || argv.includes("-f");
	const language = parseLanguage(argv);
	return Promise.all(initTemplateNames.map((templateName) => writeIssueTemplate(templateName, force, language, cwd)));
}
// src/index.ts
async function main(argv = process.argv) {
	await run(argv);
}
await main();
export { createIssueTemplate, createIssueTemplateYaml, initIssueTemplates, main };

//# sourceMappingURL=index.js.map