//! Port of musl's powf (Arm optimized-routines, MIT licensed), which is what
//! emscripten links. Using it keeps output bit-identical to the C build;
//! std.math.pow differs in the last bits.
//!
//! Copyright (c) 2017-2018, Arm Limited.
//! SPDX-License-Identifier: MIT

const log2_table_bits = 4;
const log2_n = 1 << log2_table_bits;
const exp2_table_bits = 5;
const exp2_n = 1 << exp2_table_bits;
const sign_bias_bit: u32 = 1 << (exp2_table_bits + 11);
const off: u32 = 0x3f330000;

const Log2Entry = struct { invc: f64, logc: f64 };

const log2_tab = [log2_n]Log2Entry{
    .{ .invc = 0x1.661ec79f8f3bep+0, .logc = -0x1.efec65b963019p-2 },
    .{ .invc = 0x1.571ed4aaf883dp+0, .logc = -0x1.b0b6832d4fca4p-2 },
    .{ .invc = 0x1.49539f0f010bp+0, .logc = -0x1.7418b0a1fb77bp-2 },
    .{ .invc = 0x1.3c995b0b80385p+0, .logc = -0x1.39de91a6dcf7bp-2 },
    .{ .invc = 0x1.30d190c8864a5p+0, .logc = -0x1.01d9bf3f2b631p-2 },
    .{ .invc = 0x1.25e227b0b8eap+0, .logc = -0x1.97c1d1b3b7afp-3 },
    .{ .invc = 0x1.1bb4a4a1a343fp+0, .logc = -0x1.2f9e393af3c9fp-3 },
    .{ .invc = 0x1.12358f08ae5bap+0, .logc = -0x1.960cbbf788d5cp-4 },
    .{ .invc = 0x1.0953f419900a7p+0, .logc = -0x1.a6f9db6475fcep-5 },
    .{ .invc = 0x1p+0, .logc = 0x0p+0 },
    .{ .invc = 0x1.e608cfd9a47acp-1, .logc = 0x1.338ca9f24f53dp-4 },
    .{ .invc = 0x1.ca4b31f026aap-1, .logc = 0x1.476a9543891bap-3 },
    .{ .invc = 0x1.b2036576afce6p-1, .logc = 0x1.e840b4ac4e4d2p-3 },
    .{ .invc = 0x1.9c2d163a1aa2dp-1, .logc = 0x1.40645f0c6651cp-2 },
    .{ .invc = 0x1.886e6037841edp-1, .logc = 0x1.88e9c2c1b9ff8p-2 },
    .{ .invc = 0x1.767dcf5534862p-1, .logc = 0x1.ce0a44eb17bccp-2 },
};

const log2_poly = [5]f64{
    0x1.27616c9496e0bp-2, -0x1.71969a075c67ap-2,
    0x1.ec70a6ca7baddp-2, -0x1.7154748bef6c8p-1,
    0x1.71547652ab82bp0,
};

// tab[i] = uint(2^(i/N)) - (i << 52-BITS)
const exp2_tab = [exp2_n]u64{
    0x3ff0000000000000, 0x3fefd9b0d3158574, 0x3fefb5586cf9890f, 0x3fef9301d0125b51,
    0x3fef72b83c7d517b, 0x3fef54873168b9aa, 0x3fef387a6e756238, 0x3fef1e9df51fdee1,
    0x3fef06fe0a31b715, 0x3feef1a7373aa9cb, 0x3feedea64c123422, 0x3feece086061892d,
    0x3feebfdad5362a27, 0x3feeb42b569d4f82, 0x3feeab07dd485429, 0x3feea47eb03a5585,
    0x3feea09e667f3bcd, 0x3fee9f75e8ec5f74, 0x3feea11473eb0187, 0x3feea589994cce13,
    0x3feeace5422aa0db, 0x3feeb737b0cdc5e5, 0x3feec49182a3f090, 0x3feed503b23e255d,
    0x3feee89f995ad3ad, 0x3feeff76f2fb5e47, 0x3fef199bdd85529c, 0x3fef3720dcef9069,
    0x3fef5818dcfba487, 0x3fef7c97337b9b5f, 0x3fefa4afa2a490da, 0x3fefd0765b6e4540,
};
const exp2_shift_scaled: f64 = 0x1.8p+52 / @as(f64, exp2_n);
const exp2_poly = [3]f64{ 0x1.c6af84b912394p-5, 0x1.ebfce50fac4f3p-3, 0x1.62e42ff0c52d6p-1 };

inline fn asuint(x: f32) u32 {
    return @bitCast(x);
}

inline fn asfloat(x: u32) f32 {
    return @bitCast(x);
}

// Subnormal input is normalized so ix has negative biased exponent.
inline fn log2Inline(ix: u32) f64 {
    // x = 2^k z; where z is in range [off,2*off] and exact.
    const tmp = ix -% off;
    const i = (tmp >> (23 - log2_table_bits)) % log2_n;
    const top = tmp & 0xff800000;
    const iz = ix -% top;
    const k: i32 = @as(i32, @bitCast(top)) >> 23; // arithmetic shift
    const invc = log2_tab[i].invc;
    const logc = log2_tab[i].logc;
    const z: f64 = asfloat(iz);

    // log2(x) = log1p(z/c-1)/ln2 + log2(c) + k
    const r = z * invc - 1;
    const y0 = logc + @as(f64, @floatFromInt(k));

    // Pipelined polynomial evaluation to approximate log1p(r)/ln2.
    const r2 = r * r;
    var y = log2_poly[0] * r + log2_poly[1];
    const p = log2_poly[2] * r + log2_poly[3];
    const r4 = r2 * r2;
    var q = log2_poly[4] * r + y0;
    q = p * r2 + q;
    y = y * r4 + q;
    return y;
}

// The unscaled xd must be in [-1021,1023], sign_bias sets the sign of the result.
inline fn exp2Inline(xd: f64, sign_bias: u32) f32 {
    // x = k/N + r with r in [-1/(2N), 1/(2N)]
    var kd = xd + exp2_shift_scaled;
    const ki: u64 = @bitCast(kd);
    kd -= exp2_shift_scaled; // k/N
    const r = xd - kd;

    // exp2(x) = 2^(k/N) * 2^r ~= s * (C0*r^3 + C1*r^2 + C2*r + 1)
    var t = exp2_tab[@intCast(ki % exp2_n)];
    const ski = ki +% sign_bias;
    t +%= ski << (52 - exp2_table_bits);
    const s: f64 = @bitCast(t);
    const z = exp2_poly[0] * r + exp2_poly[1];
    const r2 = r * r;
    var y = exp2_poly[2] * r + 1;
    y = z * r2 + y;
    y = y * s;
    return @floatCast(y);
}

// Returns 0 if not int, 1 if odd int, 2 if even int. The argument is
// the bit representation of a non-zero finite floating-point value.
inline fn checkint(iy: u32) u32 {
    const e = iy >> 23 & 0xff;
    if (e < 0x7f) return 0;
    if (e > 0x7f + 23) return 2;
    const sh: u5 = @intCast(0x7f + 23 - e);
    if (iy & ((@as(u32, 1) << sh) - 1) != 0) return 0;
    if (iy & (@as(u32, 1) << sh) != 0) return 1;
    return 2;
}

inline fn zeroinfnan(ix: u32) bool {
    return 2 *% ix -% 1 >= 2 *% @as(u32, 0x7f800000) - 1;
}

inline fn signed(sign_bias: u32, v: f32) f32 {
    return if (sign_bias != 0) -v else v;
}

pub fn powf(x: f32, y: f32) f32 {
    var sign_bias: u32 = 0;
    var ix = asuint(x);
    const iy = asuint(y);
    if (ix -% 0x00800000 >= 0x7f800000 - 0x00800000 or zeroinfnan(iy)) {
        // Either (x < 0x1p-126 or inf or nan) or (y is 0 or inf or nan).
        if (zeroinfnan(iy)) {
            if (2 *% iy == 0) return 1.0;
            if (ix == 0x3f800000) return 1.0;
            if (2 *% ix > 2 *% @as(u32, 0x7f800000) or 2 *% iy > 2 *% @as(u32, 0x7f800000)) return x + y;
            if (2 *% ix == 2 * 0x3f800000) return 1.0;
            if ((2 *% ix < 2 * 0x3f800000) == (iy & 0x80000000 == 0)) return 0.0; // |x|<1 && y==inf or |x|>1 && y==-inf.
            return y * y;
        }
        if (zeroinfnan(ix)) {
            var x2 = x * x;
            if (ix & 0x80000000 != 0 and checkint(iy) == 1) x2 = -x2;
            return if (iy & 0x80000000 != 0) 1 / x2 else x2;
        }
        // x and y are non-zero finite.
        if (ix & 0x80000000 != 0) {
            // Finite x < 0.
            const yint = checkint(iy);
            if (yint == 0) return (x - x) / (x - x); // invalid -> NaN
            if (yint == 1) sign_bias = sign_bias_bit;
            ix &= 0x7fffffff;
        }
        if (ix < 0x00800000) {
            // Normalize subnormal x so exponent becomes negative.
            ix = asuint(x * 0x1p23);
            ix &= 0x7fffffff;
            ix -%= 23 << 23;
        }
    }
    const logx = log2Inline(ix);
    const ylogx = @as(f64, y) * logx; // cannot overflow, y is single prec.
    if ((@as(u64, @bitCast(ylogx)) >> 47 & 0xffff) >= @as(u64, @bitCast(@as(f64, 126.0))) >> 47) {
        // |y*log(x)| >= 126.
        if (ylogx > 0x1.fffffffd1d571p+6) return signed(sign_bias, 0x1p97 * 0x1p97); // overflow
        if (ylogx <= -150.0) return signed(sign_bias, 0x1p-95 * 0x1p-95); // underflow
    }
    return exp2Inline(ylogx, sign_bias);
}
