// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

library Ord0BondingCurveSecurityExtensions {
    error ExceedsMaxSingleTrade();
    error CurveExhausted();

    function validatePurchaseAmount(uint256 purchaseAmount, uint256 maxSingleTrade, uint256 remainingSupply) internal pure {
        if (purchaseAmount > maxSingleTrade) {
            revert ExceedsMaxSingleTrade();
        }
        if (remainingSupply == 0) {
            revert CurveExhausted();
        }
    }
}
