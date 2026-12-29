/*
 * SPDX-FileCopyrightText: 2026 Euro-Office contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * Actions which plugins offer in each comment, in the comment itself and in the list of comments.
 * A plugin sets them with its method SetCommentActions. Without any of them the comments look as always.
 */
define([
    'common/main/lib/util/utils'
], function () {
    'use strict';

    Common.UI = Common.UI || {};

    Common.UI.CommentActions = new(function () {
        var plugins = []; // [{guid, items: [{id, text, icons}]}]

        var getLabel = function (text) {
            if (typeof text !== 'object')
                return String(text);
            var lang = (Common.Locale.getCurrentLanguage() || 'en').split(/[\-_]/)[0];
            return String(text[lang] || text['en'] || '');
        };

        var getIcon = function (item) {
            var icons = item.icons && Common.UI.getSuitableIcons(item.icons);
            return icons && icons['normal'] || '';
        };

        // Without items the actions of the plugin are removed
        var setActions = function (guid, items) {
            plugins = plugins.filter(function (plugin) { return plugin.guid !== guid; });
            items && items.length && plugins.push({guid: guid, items: items});
        };

        var getHtml = function (getItemHtml) {
            return plugins.map(function (plugin) {
                return plugin.items.map(function (item) {
                    var label = _.escape(getLabel(item.text));
                    return getItemHtml(' role="button" aria-label="' + label + '" data-guid="' + _.escape(plugin.guid) + '" data-action="' + _.escape(item.id) + '"', label, getIcon(item));
                }).join('');
            }).join('');
        };

        // Actions with an icon are beside the other buttons
        var getButtonsHtml = function () {
            return getHtml(function (attributes, label, icon) {
                if (!icon) return '';
                icon = icon.replace(/["'()\\\s]/g, function (char) { return '%' + char.charCodeAt(0).toString(16).padStart(2, '0'); });
                return '<div class="btn-comment-action comment-action"' + attributes + ' style="background-image: url(\'' + _.escape(icon) + '\');"></div>';
            });
        };

        // The name of the author leaves room for the buttons
        var getSpace = function () {
            var count = plugins.reduce(function (sum, plugin) { return sum + plugin.items.filter(getIcon).length; }, 0);
            return count ? ' style="--comment-action-buttons: ' + count + ';"' : '';
        };

        // The others are lines of text below the comment
        var getLabelsHtml = function () {
            return getHtml(function (attributes, label, icon) {
                return icon ? '' : '<div class="comment-action-line"><label class="comment-action" tabindex="-1"' + attributes + '>' + label + '</label></div>';
            });
        };

        // Returns the tips, which have to be removed with the comment
        var addTooltips = function ($el) {
            return $el.find('.btn-comment-action').toArray().map(function (el) {
                var $button = $(el);
                $button.tooltip({title: $button.attr('aria-label'), placement: 'cursor'});
                return $button.data('bs.tooltip').tip();
            });
        };

        // The action under the click, or undefined
        var getClicked = function ($target) {
            if ($target.hasClass('comment-action'))
                return {guid: $target.attr('data-guid'), id: $target.attr('data-action')};
        };

        return {
            setActions: setActions,
            getButtonsHtml: getButtonsHtml,
            getLabelsHtml: getLabelsHtml,
            getSpace: getSpace,
            addTooltips: addTooltips,
            getClicked: getClicked
        };
    })();
});
