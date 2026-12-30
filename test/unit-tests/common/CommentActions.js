/*!
 * SPDX-FileCopyrightText: 2026 Euro-Office contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// Actions of plugins in the comments. Their labels and icons come from the
// plugin and are put into HTML, so they must arrive as text.
define(['common/main/lib/util/commentActions'], function () {
    describe('Comment actions of plugins', function () {
        var actions, getSuitableIcons, getCurrentLanguage;

        before(function () {
            actions = Common.UI.CommentActions;
            getSuitableIcons = Common.UI.getSuitableIcons;
            getCurrentLanguage = Common.Locale.getCurrentLanguage;
            Common.UI.getSuitableIcons = function (icons) { return {normal: icons}; };
            Common.Locale.getCurrentLanguage = function () { return 'da-DK'; };
        });

        after(function () {
            Common.UI.getSuitableIcons = getSuitableIcons;
            Common.Locale.getCurrentLanguage = getCurrentLanguage;
        });

        afterEach(function () {
            actions.setActions('one', []);
            actions.setActions('two', []);
        });

        var render = function () {
            return $('<div>').html(actions.getButtonsHtml() + actions.getLabelsHtml());
        };

        it('adds nothing without actions', function () {
            assert.equal(actions.getButtonsHtml() + actions.getLabelsHtml() + actions.getSpace(), '');
        });

        it('shows an icon as a button and the rest as text, in the language of the editor', function () {
            actions.setActions('one', [{id: 'ask', text: {en: 'Ask', da: 'Spørg'}, icons: 'a b.svg'}, {id: 'plain', text: {en: 'Only English'}}]);
            var $el = render();
            assert.equal($el.find('.btn-comment-action').attr('aria-label'), 'Spørg');
            assert.include($el.find('.btn-comment-action').attr('style'), "url('a%20b.svg')");
            assert.equal($el.find('label').text(), 'Only English');
            assert.include(actions.getSpace(), ': 1;');
        });

        it('knows which action of which plugin was clicked', function () {
            actions.setActions('one', [{id: 'ask', text: 'Ask'}]);
            actions.setActions('two', [{id: 'ask', text: 'Ask too'}]);
            assert.deepEqual(actions.getClicked(render().find('.comment-action').last()), {guid: 'two', id: 'ask'});
            assert.isUndefined(actions.getClicked($('<div class="btn-resolve">')));
            actions.setActions('one', []);
            assert.equal(render().find('.comment-action').length, 1);
        });

        it('takes labels, ids and icons as text', function () {
            var bad = '"><img src=x onerror=alert(1)>';
            actions.setActions('one', [{id: bad, text: bad}, {id: 'icon', text: bad, icons: "x');background:red;\"><img src=x>"}]);
            var $el = render();
            assert.equal($el.find('img').length, 0);
            assert.equal($el.find('label').text(), bad);
            assert.equal($el.find('label').attr('data-action'), bad);
            assert.notInclude($el.find('.btn-comment-action').attr('style'), "x')");
        });
    });
});
