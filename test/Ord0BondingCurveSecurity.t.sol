// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../contracts/Ord0BondingCurveSecurityExtensions.sol";

contract Ord0BondingCurveSecurityTest is Test {
    function testRejectExcessiveSingleTrade() public {
        vm.expectRevert(Ord0BondingCurveSecurityExtensions.ExceedsMaxSingleTrade.selector);
        Ord0BondingCurveSecurityExtensions.validatePurchaseAmount(1000, 500, 10000);
    }
}
